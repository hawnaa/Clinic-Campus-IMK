"use client";

import { useState } from "react";
import { BookOpen, Clock, X } from "lucide-react";
import type { Tables } from "@/types/database.types";

interface HealthTipsClientProps {
  tips: Tables<"health_tips">[];
}

export function HealthTipsClient({ tips }: HealthTipsClientProps) {
  const [selectedTip, setSelectedTip] = useState<Tables<"health_tips"> | null>(
    null
  );

  return (
    <>
      <div className="anim-enter px-4 pt-3 pb-24 space-y-3">
        {tips.map((tip) => (
        <button
          key={tip.id}
          type="button"
          onClick={() => setSelectedTip(tip)}
          className="w-full text-left bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_1px_4px_rgba(15,23,42,0.04)] p-4 space-y-2 transition-transform duration-150 active:scale-[0.99] hover:border-[var(--color-primary)]/40"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)] text-[11px] leading-none font-semibold">
              {tip.category}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--color-text-muted)] tabular-nums">
              <Clock className="w-3 h-3" />
              {tip.read_time}
            </span>
          </div>
          <h2 className="text-[16px] leading-[1.35] font-bold text-[var(--color-text-main)]">
            {tip.title}
          </h2>
          <p className="text-[13px] leading-[1.5] text-[var(--color-text-muted)] line-clamp-2">
            {tip.summary}
          </p>
        </button>
      ))}

      </div>

      {selectedTip ? (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tip-dialog-title"
        >
          <div className="anim-enter w-full max-w-[380px] bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-xl p-5 space-y-3.5 max-h-[82dvh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1.5 min-w-0">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)] text-[11px] leading-none font-semibold">
                  <BookOpen className="w-3 h-3" />
                  {selectedTip.category}
                </span>
                <h3
                  id="tip-dialog-title"
                  className="text-[18px] leading-[1.3] font-bold text-[var(--color-text-main)]"
                >
                  {selectedTip.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTip(null)}
                aria-label="Tutup artikel"
                className="min-h-[44px] min-w-[44px] shrink-0 inline-flex items-center justify-center rounded-xl text-[var(--color-text-muted)] hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-[14px] leading-[1.6] text-[var(--color-text-main)]">
              {selectedTip.content}
            </p>

            <button
              type="button"
              onClick={() => setSelectedTip(null)}
              className="w-full min-h-[44px] px-4 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white text-[14px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center"
            >
              Selesai Membaca
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
