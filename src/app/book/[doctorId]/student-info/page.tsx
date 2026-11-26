import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getStudentSession } from "@/lib/auth";
import { TIME_SLOTS } from "@/lib/clinic-utils";
import { TopAppBar } from "@/components/TopAppBar";
import { BottomNav } from "@/components/BottomNav";
import { StudentInfoFormClient } from "@/components/StudentInfoFormClient";

export const dynamic = "force-dynamic";

interface StudentInfoPageProps {
  params: Promise<{ doctorId: string }>;
  searchParams: Promise<{ date?: string; slot?: string }>;
}

export default async function StudentInfoPage({
  params,
  searchParams,
}: StudentInfoPageProps) {
  const { doctorId: rawId } = await params;
  const { date, slot } = await searchParams;
  const doctorId = Number(rawId);

  if (!Number.isInteger(doctorId) || doctorId <= 0) {
    notFound();
  }

  const isValidDate = typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date);
  const isValidSlot =
    typeof slot === "string" &&
    TIME_SLOTS.includes(slot as (typeof TIME_SLOTS)[number]);

  if (!isValidDate || !isValidSlot) {
    redirect(`/book/${doctorId}/schedule`);
  }

  const [supabase, session] = await Promise.all([
    createClient(),
    getStudentSession(),
  ]);

  const { data: doctor } = await supabase
    .from("doctors")
    .select("*")
    .eq("id", doctorId)
    .eq("is_active", true)
    .maybeSingle();

  if (!doctor) {
    notFound();
  }

  return (
    <>
      <TopAppBar
        title="Data Mahasiswa"
        backHref={`/book/${doctorId}/schedule?date=${encodeURIComponent(date)}`}
        backLabel="Kembali"
        stepLabel="2/3"
      />
      <main className="flex-1">
        <StudentInfoFormClient
          doctor={doctor}
          appointmentDate={date}
          timeSlot={slot}
          session={session}
        />
      </main>
      <BottomNav />
    </>
  );
}
