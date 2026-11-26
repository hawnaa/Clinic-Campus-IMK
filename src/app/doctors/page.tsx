import { createClient } from "@/lib/supabase/server";
import { TopAppBar } from "@/components/TopAppBar";
import { BottomNav } from "@/components/BottomNav";
import { DoctorListClient } from "@/components/DoctorListClient";

export const dynamic = "force-dynamic";

interface DoctorsPageProps {
  searchParams: Promise<{ focus?: string }>;
}

export default async function DoctorsPage({ searchParams }: DoctorsPageProps) {
  const params = await searchParams;
  const supabase = await createClient();

  const { data: doctors } = await supabase
    .from("doctors")
    .select("*")
    .eq("is_active", true)
    .order("id", { ascending: true });

  return (
    <>
      <TopAppBar title="Pilih Dokter" backHref="/" backLabel="Kembali" />
      <main className="flex-1">
        <DoctorListClient
          doctors={doctors ?? []}
          initialFocusSearch={params.focus === "search"}
        />
      </main>
      <BottomNav />
    </>
  );
}
