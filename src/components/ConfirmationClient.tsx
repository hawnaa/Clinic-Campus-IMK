"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import type { Tables } from "@/types/database.types";
import { formatShortDate } from "@/lib/clinic-utils";

export interface AppointmentWithDoctor extends Tables<"appointments"> {
  doctor: Tables<"doctors"> | null;
}

interface ConfirmationClientProps {
  appointment: AppointmentWithDoctor;
}

export function ConfirmationClient({ appointment }: ConfirmationClientProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(appointment.booking_code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="anim-enter px-4 pt-6 pb-24 space-y-5">
      <div className="text-center space-y-2.5">
        <div className="w-16 h-16 rounded-full bg-emerald-600 text-white mx-auto flex items-center justify-center shadow-sm">
          <Check className="w-8 h-8 stroke-[3]" />
        </div>
        <h1 className="text-[22px] leading-[1.25] font-bold tracking-tight text-[var(--color-text-main)]">
          Appointment Confirmed!
        </h1>
        <p className="text-[14px] leading-[1.5] text-[var(--color-text-muted)] max-w-[300px] mx-auto">
          Janji konsultasi klinik kampus Anda berhasil dijadwalkan.
        </p>
      </div>

      <div className="rounded-2xl bg-emerald-100/90 border border-emerald-300 px-4 py-3 text-center">
        <p className="text-[12px] leading-[1.45] text-emerald-900 font-medium">
          <span className="font-bold">Pengingat:</span> Harap hadir 10 menit
          sebelum jadwal dengan menunjukkan kode{" "}
          <span className="font-bold tabular-nums">{appointment.booking_code}</span>.
        </p>
      </div>

      <section className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_1px_4px_rgba(15,23,42,0.04)] p-4 divide-y divide-[var(--color-border)] text-[14px]">
        <div className="pb-3 flex items-center justify-between gap-3">
          <span className="text-[var(--color-text-muted)]">Kode Booking</span>
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[36px] px-2.5 rounded-lg hover:bg-[var(--color-bg-app)] font-bold text-[var(--color-primary)] tabular-nums inline-flex items-center gap-1.5"
          >
            <span>{appointment.booking_code}</span>
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        <div className="py-3 flex items-center justify-between gap-3">
          <span className="text-[var(--color-text-muted)]">Dokter</span>
          <span className="font-semibold text-[var(--color-text-main)] text-right">
            {appointment.doctor?.name ?? "Dokter Klinik"}
          </span>
        </div>

        <div className="py-3 flex items-center justify-between gap-3">
          <span className="text-[var(--color-text-muted)]">Jadwal</span>
          <span className="font-semibold text-[var(--color-text-main)] text-right tabular-nums">
            {formatShortDate(appointment.appointment_date)} •{" "}
            {appointment.time_slot}
          </span>
        </div>

        <div className="pt-3 flex items-center justify-between gap-3">
          <span className="text-[var(--color-text-muted)]">Lokasi</span>
          <span className="font-medium text-[var(--color-text-main)] text-right">
            {appointment.doctor?.clinic_location ?? "Campus Clinic"}
          </span>
        </div>
      </section>

      <div className="space-y-3 pt-1">
        <Link
          href="/appointments"
          className="w-full min-h-[48px] px-5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white text-[14px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center transition-transform duration-150 active:scale-[0.98]"
        >
          View My Appointments
        </Link>
        <Link
          href="/"
          className="w-full min-h-[48px] px-5 rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)] text-[14px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center transition-transform duration-150 active:scale-[0.98]"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
