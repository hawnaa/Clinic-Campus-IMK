import { getStudentSession } from "@/lib/auth";
import { TopAppBar } from "@/components/TopAppBar";
import { BottomNav } from "@/components/BottomNav";
import { ProfileClient } from "@/components/ProfileClient";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await getStudentSession();

  return (
    <>
      <TopAppBar
        title="Profil & Bantuan"
        backHref="/"
        backLabel="Home"
        inlineTitle
      />
      <main className="flex-1">
        <ProfileClient session={session} />
      </main>
      <BottomNav />
    </>
  );
}
