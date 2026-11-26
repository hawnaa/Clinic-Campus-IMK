import { createClient } from "@/lib/supabase/server";
import { getNext7Days } from "@/lib/clinic-utils";
import { TopAppBar } from "@/components/TopAppBar";
import { BottomNav } from "@/components/BottomNav";
import { AppointmentsClient } from "@/components/AppointmentsClient";

export const dynamic = "force-dynamic";

export default async function AppointmentsPage() {
  const supabase = await createClient();
  const days = getNext7Days();

  const { data: appointments } = await supabase
    .from("appointments")
    .select("*, doctor:doctors(*)")
    .order("appointment_date", { ascending: false })
    .order("time_slot", { ascending: true });

  return (
    <>
      <TopAppBar
        title="My Appointments"
        backHref="/"
        backLabel="Home"
        inlineTitle
      />
      <main className="flex-1">
        <AppointmentsClient
          initialAppointments={appointments ?? []}
          days={days}
        />
      </main>
      <BottomNav />
    </>
  );
}
