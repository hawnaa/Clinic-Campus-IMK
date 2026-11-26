import Link from "next/link";
import { TopAppBar } from "@/components/TopAppBar";

export default function NotFound() {
  return (
    <>
      <TopAppBar title="Page Not Found" backHref="/" />
      <main className="flex-1 px-4 py-10 flex items-center justify-center">
        <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_1px_4px_rgba(15,23,42,0.04)] p-6 text-center space-y-3 w-full">
          <h2 className="text-[18px] font-bold text-[var(--color-text-main)]">
            Record Not Found
          </h2>
          <p className="text-[14px] leading-[1.55] text-[var(--color-text-muted)]">
            The requested clinic page or booking code could not be found.
          </p>
          <Link
            href="/"
            className="min-h-[44px] px-5 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white text-[14px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center"
          >
            Back to Home
          </Link>
        </div>
      </main>
    </>
  );
}
