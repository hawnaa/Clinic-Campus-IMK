import { TopAppBar } from "@/components/TopAppBar";
import { ForgotPasswordClient } from "@/components/ForgotPasswordClient";

export default function ForgotPasswordPage() {
  return (
    <>
      <TopAppBar backHref="/login" backLabel="Kembali" />
      <main className="flex-1">
        <ForgotPasswordClient />
      </main>
    </>
  );
}
