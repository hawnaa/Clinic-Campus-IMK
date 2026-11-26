import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BottomNav } from "@/components/BottomNav";
import { ConfirmationClient } from "@/components/ConfirmationClient";

export const dynamic = "force-dynamic";

interface ConfirmationPageProps {
  params: Promise<{ code: string }>;
}

export default async function ConfirmationPage({
  params,
}: ConfirmationPageProps) {
  const { code } = await params;
  const bookingCode = decodeURIComponent(code).trim();

  const supabase = await createClient();
  const { data: appointment } = await supabase
    .from("appointments")
    .select("*, doctor:doctors(*)")
    .eq("booking_code", bookingCode)
    .maybeSingle();

  if (!appointment) {
    notFound();
  }

  return (
    <>
      <main className="flex-1">
        <ConfirmationClient appointment={appointment} />
      </main>
      <BottomNav />
    </>
  );
}
