import { TopAppBar } from "@/components/TopAppBar";
import { RegisterFormClient } from "@/components/RegisterFormClient";

export default function RegisterPage() {
  return (
    <>
      <TopAppBar backHref="/login" backLabel="Kembali" />
      <main className="flex-1">
        <RegisterFormClient />
      </main>
    </>
  );
}
