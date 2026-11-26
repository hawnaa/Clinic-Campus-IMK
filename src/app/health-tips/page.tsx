import { createClient } from "@/lib/supabase/server";
import { TopAppBar } from "@/components/TopAppBar";
import { BottomNav } from "@/components/BottomNav";
import { HealthTipsClient } from "@/components/HealthTipsClient";

export const dynamic = "force-dynamic";

export default async function HealthTipsPage() {
  const supabase = await createClient();
  const { data: tips } = await supabase
    .from("health_tips")
    .select("*")
    .order("id", { ascending: true });

  return (
    <>
      <TopAppBar
        title="Health Tips"
        backHref="/"
        backLabel="Home"
        inlineTitle
      />
      <main className="flex-1">
        <HealthTipsClient tips={tips ?? []} />
      </main>
      <BottomNav />
    </>
  );
}
