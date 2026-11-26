import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { FACULTY_PROGRAMS, TIME_SLOTS } from "@/lib/clinic-utils";
import { TopAppBar } from "@/components/TopAppBar";
import { BottomNav } from "@/components/BottomNav";
import { ReviewAppointmentClient } from "@/components/ReviewAppointmentClient";

export const dynamic = "force-dynamic";

interface ReviewPageProps {
  params: Promise<{ doctorId: string }>;
  searchParams: Promise<{
    date?: string;
    slot?: string;
    name?: string;
    npm?: string;
    faculty?: string;
    prodi?: string;
    email?: string;
    phone?: string;
    purpose?: string;
    notes?: string;
  }>;
}

export default async function ReviewPage({
  params,
  searchParams,
}: ReviewPageProps) {
  const { doctorId: rawId } = await params;
  const query = await searchParams;
  const doctorId = Number(rawId);

  if (!Number.isInteger(doctorId) || doctorId <= 0) {
    notFound();
  }

  const isValidDate =
    typeof query.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(query.date);
  const isValidSlot =
    typeof query.slot === "string" &&
    TIME_SLOTS.includes(query.slot as (typeof TIME_SLOTS)[number]);

  if (!isValidDate || !isValidSlot || !query.name || !query.npm) {
    redirect(`/book/${doctorId}/schedule`);
  }

  const supabase = await createClient();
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
        title="Konfirmasi Janji"
        backHref={`/book/${doctorId}/student-info?date=${encodeURIComponent(query.date!)}&slot=${encodeURIComponent(query.slot!)}`}
        backLabel="Kembali"
        stepLabel="3/3"
      />
      <main className="flex-1">
        <ReviewAppointmentClient
          doctor={doctor}
          appointmentDate={query.date!}
          timeSlot={query.slot!}
          studentName={query.name}
          studentNpm={query.npm}
          faculty={query.faculty ?? FACULTY_PROGRAMS[0].faculty}
          programStudi={query.prodi ?? FACULTY_PROGRAMS[0].programs[0]}
          studentEmail={query.email ?? ""}
          phoneNumber={query.phone ?? ""}
          visitPurpose={query.purpose ?? "General Check-up"}
          reasonForVisit={query.notes ?? ""}
        />
      </main>
      <BottomNav />
    </>
  );
}
