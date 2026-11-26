"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import type { Tables } from "@/types/database.types";
import {
  type DayOption,
  formatTimeRange,
  getDoctorInitials,
  TIME_SLOTS,
} from "@/lib/clinic-utils";

interface SchedulePickerClientProps {
  doctor: Tables<"doctors">;
  days: DayOption[];
  initialDate: string;
  bookedSlotsByDate: Record<string, string[]>;
}

export function SchedulePickerClient({
  doctor,
  days,
  initialDate,
  bookedSlotsByDate,
}: SchedulePickerClientProps) {
  const router = useRouter();
  const validInitialDate = days.some((d) => d.iso === initialDate)
    ? initialDate
    : days[0]?.iso ?? "";

  const [selectedDate, setSelectedDate] = useState<string>(validInitialDate);
  const [selectedSlot, setSelectedSlot] = useState<string>("");

  const bookedForSelectedDate = new Set(bookedSlotsByDate[selectedDate] ?? []);

  const handleDateChange = (iso: string) => {
    setSelectedDate(iso);
    setSelectedSlot("");
  };

  const handleConfirm = () => {
    if (!selectedDate || !selectedSlot) return;
    router.push(
      `/book/${doctor.id}/student-info?date=${encodeURIComponent(selectedDate)}&slot=${encodeURIComponent(selectedSlot)}`
    );
  };

  return (
    <div className="anim-enter px-4 pt-3 pb-24 space-y-5">
      <section className="bg-[var(--color-primary-soft)] rounded-2xl p-3.5 flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-slate-200 text-[var(--color-text-main)] font-bold text-[15px] flex items-center justify-center shrink-0">
          {getDoctorInitials(doctor.name)}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-[15px] leading-[1.3] font-bold text-[var(--color-text-main)] truncate">
            {doctor.name}
          </h2>
          <p className="text-[12px] font-semibold text-[var(--color-primary)]">
            {doctor.specialization}
          </p>
          <p className="text-[12px] text-[var(--color-text-muted)] truncate">
            Campus Clinic • {doctor.clinic_location}
          </p>
        </div>
      </section>

      <section className="space-y-2.5">
        <h3 className="text-[15px] leading-[1.35] font-bold text-[var(--color-text-main)]">
          1. Pilih Tanggal Konsultasi
        </h3>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {days.map((day) => {
            const isSelected = day.iso === selectedDate;
            return (
              <button
                key={day.iso}
                type="button"
                onClick={() => handleDateChange(day.iso)}
                className={`min-w-[60px] min-h-[68px] px-2.5 py-2 rounded-2xl border flex flex-col items-center justify-center gap-1 shrink-0 transition-transform duration-150 active:scale-[0.98] ${
                  isSelected
                    ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white"
                    : "bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-text-main)]"
                }`}
              >
                <span
                  className={`text-[12px] leading-none font-medium ${
                    isSelected ? "text-white/90" : "text-[var(--color-text-muted)]"
                  }`}
                >
                  {day.dayShort}
                </span>
                <span className="text-[17px] leading-none font-bold tabular-nums">
                  {day.dayNum}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[15px] leading-[1.35] font-bold text-[var(--color-text-main)]">
            2. Pilih Slot Waktu
          </h3>
          <div className="flex items-center gap-3 text-[11px] font-semibold text-[var(--color-text-muted)]">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-[var(--color-surface)] border border-slate-300" />
              Tersedia
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-[var(--color-primary)]" />
              Dipilih
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-slate-300" />
              Penuh
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {TIME_SLOTS.map((slot) => {
            const isBooked = bookedForSelectedDate.has(slot);
            const isSelected = selectedSlot === slot && !isBooked;
            const rangeText = formatTimeRange(slot);

            return (
              <button
                key={slot}
                type="button"
                disabled={isBooked}
                onClick={() => setSelectedSlot(slot)}
                className={`min-h-[46px] px-3 rounded-2xl border text-[13px] font-semibold tabular-nums whitespace-nowrap shrink-0 inline-flex items-center justify-center transition-transform duration-150 ${
                  isBooked
                    ? "bg-[#E2E8F0] border-slate-300/70 text-slate-400 line-through cursor-not-allowed"
                    : isSelected
                    ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white shadow-xs active:scale-[0.98]"
                    : "bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-text-main)] hover:border-[var(--color-primary)]/40 active:scale-[0.98]"
                }`}
              >
                {isBooked ? `${slot} (Penuh)` : rangeText}
              </button>
            );
          })}
        </div>
      </section>

      <button
        type="button"
        disabled={!selectedSlot}
        onClick={handleConfirm}
        className="w-full min-h-[48px] px-5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white text-[14px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 transition-transform duration-150 active:scale-[0.98]"
      >
        <span>Lanjut Isi Data Mahasiswa</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}
