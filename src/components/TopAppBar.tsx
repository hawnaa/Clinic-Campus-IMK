"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface TopAppBarProps {
  title?: string;
  backHref?: string;
  backLabel?: string;
  stepLabel?: string;
  inlineTitle?: boolean;
}

export function TopAppBar({
  title,
  backHref,
  backLabel = "Kembali",
  stepLabel,
  inlineTitle = false,
}: TopAppBarProps) {
  const router = useRouter();

  const backButtonClass =
    "min-h-[44px] px-4 rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)] text-[13px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5 transition-transform duration-150 active:scale-[0.98]";

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl backdrop-saturate-150 border-b border-black/[0.06] px-4 pt-3 pb-2.5 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          {backHref ? (
            <Link href={backHref} className={backButtonClass}>
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>{backLabel}</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => router.back()}
              className={backButtonClass}
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>{backLabel}</span>
            </button>
          )}

          {inlineTitle && title ? (
            <h1 className="text-[18px] leading-[1.25] font-bold tracking-tight text-[var(--color-text-main)] truncate min-w-0">
              {title}
            </h1>
          ) : null}
        </div>

        {stepLabel ? (
          <span className="shrink-0 whitespace-nowrap inline-flex items-center px-3.5 py-1.5 rounded-full bg-[var(--color-primary)] text-white text-[12px] leading-none font-bold tracking-wide tabular-nums">
            {stepLabel}
          </span>
        ) : null}
      </div>

      {!inlineTitle && title ? (
        <h1 className="text-[22px] leading-[1.25] font-bold tracking-tight text-[var(--color-text-main)]">
          {title}
        </h1>
      ) : null}
    </header>
  );
}
