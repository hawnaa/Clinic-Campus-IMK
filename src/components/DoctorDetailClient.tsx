"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import type { Tables } from "@/types/database.types";
import { type DayOption, getDoctorInitials } from "@/lib/clinic-utils";

interface DoctorDetailClientProps {
  doctor: Tables<"doctors">;
  days: DayOption[];
  bookedCountsByDate: Record<string, number>;
  totalSlotsPerDay: number;
}

export function DoctorDetailClient({
  doctor,
  days,
  bookedCountsByDate,
  totalSlotsPerDay,
}: DoctorDetailClientProps) {
  const [activeTab, setActiveTab] = useState<"about" | "schedule" | "reviews">(
    "about"
  );
  const [selectedDate, setSelectedDate] = useState<string>(days[0]?.iso ?? "");

  return (
    <div className="anim-enter px-4 pt-3 pb-24 space-y-4">
      <section className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_1px_4px_rgba(15,23,42,0.04)] p-4 space-y-4">
        <div className="flex items-center gap-3.5">
          <div className="w-16 h-16 rounded-full bg-slate-200/80 text-[var(--color-text-main)] font-bold text-[18px] flex items-center justify-center shrink-0">
            {getDoctorInitials(doctor.name)}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-[17px] leading-[1.3] font-bold text-[var(--color-text-main)] truncate">
              {doctor.name}
            </h2>
            <p className="text-[13px] font-medium text-[var(--color-primary)]">
              {doctor.specialization}
            </p>
            <div className="mt-1 flex items-center gap-1.5 text-[12px] font-medium text-[var(--color-text-muted)] tabular-nums">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
              <span className="font-semibold text-[var(--color-text-main)]">
                {Number(doctor.rating).toFixed(1)}
              </span>
              <span>•</span>
              <span>{doctor.experience_years} thn</span>
            </div>
          </div>
        </div>

        <div
          className="grid grid-cols-3 gap-1 p-1 rounded-full bg-slate-200/70"
          role="tablist"
          aria-label="Detail profil dokter"
        >
          {(["about", "schedule", "reviews"] as const).map((tab) => {
            const label =
              tab === "about"
                ? "About"
                : tab === "schedule"
                ? "Schedule"
                : "Reviews";
            const isSelected = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab)}
                className={`min-h-[44px] rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center transition-transform duration-150 active:scale-[0.98] ${
                  isSelected
                    ? "bg-[var(--color-surface)] text-[var(--color-text-main)] shadow-xs"
                    : "text-[var(--color-text-muted)]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {activeTab === "about" ? (
          <p className="text-[14px] leading-[1.6] text-[var(--color-text-muted)]">
            {doctor.about}
          </p>
        ) : activeTab === "schedule" ? (
          <div className="space-y-2.5">
            <p className="text-[13px] text-[var(--color-text-muted)]">
              Pilih tanggal untuk melihat ketersediaan slot konsultasi:
            </p>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {days.map((day) => {
                const isSelected = day.iso === selectedDate;
                const avail = Math.max(
                  0,
                  totalSlotsPerDay - (bookedCountsByDate[day.iso] ?? 0)
                );
                return (
                  <button
                    key={day.iso}
                    type="button"
                    onClick={() => setSelectedDate(day.iso)}
                    className={`min-w-[58px] min-h-[64px] px-2 py-1.5 rounded-2xl border flex flex-col items-center justify-center gap-0.5 shrink-0 ${
                      isSelected
                        ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white"
                        : "bg-[var(--color-bg-app)] border-[var(--color-border)] text-[var(--color-text-main)]"
                    }`}
                  >
                    <span className="text-[11px] font-semibold">
                      {day.dayShort}
                    </span>
                    <span className="text-[15px] font-bold tabular-nums">
                      {day.dayNum}
                    </span>
                    <span className="text-[10px] font-semibold tabular-nums opacity-90">
                      {avail} slot
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-2.5 text-[13px]">
            <div className="p-3 rounded-xl bg-[var(--color-bg-app)] space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[var(--color-text-main)]">
                  Mahasiswa Informatika
                </span>
                <span className="text-amber-500 font-semibold tabular-nums">
                  ★ 5.0
                </span>
              </div>
              <p className="text-[var(--color-text-muted)]">
                Penjelasan ramah, pemeriksaan teliti, dan antrean klinik tepat
                waktu.
              </p>
            </div>
          </div>
        )}
      </section>

      <section className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_1px_4px_rgba(15,23,42,0.04)] p-4 divide-y divide-[var(--color-border)] text-[13px]">
        <div className="pb-3 flex items-center justify-between gap-3">
          <span className="text-[var(--color-text-muted)] font-medium">
            Lokasi Klinik
          </span>
          <span className="text-[var(--color-text-main)] font-semibold text-right">
            {doctor.clinic_location}
          </span>
        </div>
        <div className="py-3 flex items-center justify-between gap-3">
          <span className="text-[var(--color-text-muted)] font-medium">
            Jam Praktik
          </span>
          <span className="text-[var(--color-text-main)] font-semibold text-right tabular-nums">
            Senin - Sabtu, {doctor.practice_hours}
          </span>
        </div>
        <div className="pt-3 flex items-center justify-between gap-3">
          <span className="text-[var(--color-text-muted)] font-medium">
            Biaya Mahasiswa
          </span>
          <span className="text-emerald-700 font-semibold text-right">
            Gratis (NPM Aktif)
          </span>
        </div>
      </section>

      <Link
        href={`/book/${doctor.id}/schedule?date=${encodeURIComponent(selectedDate)}`}
        className="w-full min-h-[48px] px-5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white text-[14px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 transition-transform duration-150 active:scale-[0.98]"
      >
        <span>Select Doctor & Choose Schedule</span>
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
