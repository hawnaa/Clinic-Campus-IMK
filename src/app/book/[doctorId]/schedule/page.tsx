import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getNext7Days } from "@/lib/clinic-utils";
import { TopAppBar } from "@/components/TopAppBar";
import { BottomNav } from "@/components/BottomNav";
import { SchedulePickerClient } from "@/components/SchedulePickerClient";

export const dynamic = "force-dynamic";

interface BookSchedulePageProps {
  params: Promise<{ doctorId: string }>;
  searchParams: Promise<{ date?: string }>;
}

export default async function BookSchedulePage({
  params,
  searchParams,
}: BookSchedulePageProps) {
  const { doctorId: rawId } = await params;
  const { date: queryDate } = await searchParams;
  const doctorId = Number(rawId);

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
      .select("appointment_date, time_slot")
      .eq("doctor_id", doctorId)
      .eq("status", "confirmed")
      .gte("appointment_date", startDate)
      .lte("appointment_date", endDate),
  ]);

  if (!doctorRes.data) {
    notFound();
  }

  const bookedSlotsByDate: Record<string, string[]> = {};
  for (const row of bookingsRes.data ?? []) {
    if (!bookedSlotsByDate[row.appointment_date]) {
      bookedSlotsByDate[row.appointment_date] = [];
    }
    bookedSlotsByDate[row.appointment_date].push(row.time_slot);
  }

  const initialDate =
    queryDate && days.some((d) => d.iso === queryDate)
      ? queryDate
      : days[0].iso;

  return (
    <>
      <TopAppBar
        title="Pilih Jadwal"
        backHref={`/doctors/${doctorId}`}
        backLabel="Kembali"
        stepLabel="1/3"
      />
      <main className="flex-1">
        <SchedulePickerClient
          doctor={doctorRes.data}
          days={days}
          initialDate={initialDate}
          bookedSlotsByDate={bookedSlotsByDate}
        />
      </main>
      <BottomNav />
    </>
  );
}
