import { redirect } from "next/navigation";
import { TopAppBar } from "@/components/TopAppBar";
import { ResetPasswordClient } from "@/components/ResetPasswordClient";

interface ResetPasswordPageProps {
  searchParams: Promise<{ email?: string; token?: string }>;
}

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const { email, token } = await searchParams;
  if (!email) {
    redirect("/forgot-password");
  }

  return (
    <>
      <TopAppBar backHref="/forgot-password" backLabel="Kembali" />
      <main className="flex-1">
        <ResetPasswordClient email={email} token={token} />
      </main>
    </>
  );
}
