import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getNext7Days, TIME_SLOTS } from "@/lib/clinic-utils";
import { TopAppBar } from "@/components/TopAppBar";
import { BottomNav } from "@/components/BottomNav";
import { DoctorDetailClient } from "@/components/DoctorDetailClient";

export const dynamic = "force-dynamic";

interface DoctorDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function DoctorDetailPage({
  params,
}: DoctorDetailPageProps) {
  const { id } = await params;
  const doctorId = Number(id);
  if (!Number.isInteger(doctorId) || doctorId <= 0) {
    notFound();
  }

  const supabase = await createClient();
  const days = getNext7Days();
  const startDate = days[0].iso;
  const endDate = days[days.length - 1].iso;

  const [doctorRes, bookingsRes] = await Promise.all([
    supabase
      .from("doctors")
      .select("*")
      .eq("id", doctorId)
      .eq("is_active", true)
      .maybeSingle(),
    supabase
      .from("appointments")
      .select("appointment_date")
      .eq("doctor_id", doctorId)
      .eq("status", "confirmed")
      .gte("appointment_date", startDate)
      .lte("appointment_date", endDate),
  ]);

  if (!doctorRes.data) {
    notFound();
  }

  const bookedCountsByDate: Record<string, number> = {};
  for (const row of bookingsRes.data ?? []) {
    bookedCountsByDate[row.appointment_date] =
      (bookedCountsByDate[row.appointment_date] ?? 0) + 1;
  }

  return (
    <>
      <TopAppBar title="Profil Dokter" backHref="/doctors" backLabel="Kembali" />
      <main className="flex-1">
        <DoctorDetailClient
          doctor={doctorRes.data}
          days={days}
          bookedCountsByDate={bookedCountsByDate}
          totalSlotsPerDay={TIME_SLOTS.length}
        />
      </main>
      <BottomNav />
    </>
  );
}
