"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Check } from "lucide-react";
import type { Tables } from "@/types/database.types";
import { formatDisplayDate, formatTimeRange } from "@/lib/clinic-utils";
import { saveStudentProfile } from "@/lib/student-profile";
import { createAppointmentAction } from "@/app/actions";

interface ReviewAppointmentClientProps {
  doctor: Tables<"doctors">;
  appointmentDate: string;
  timeSlot: string;
  studentName: string;
  studentNpm: string;
  faculty: string;
  programStudi: string;
  studentEmail: string;
  phoneNumber: string;
  visitPurpose: string;
  reasonForVisit: string;
}

export function ReviewAppointmentClient({
  doctor,
  appointmentDate,
  timeSlot,
  studentName,
  studentNpm,
  faculty,
  programStudi,
  studentEmail,
  phoneNumber,
  visitPurpose,
  reasonForVisit,
}: ReviewAppointmentClientProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleConfirm = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError("");

    const result = await createAppointmentAction({
      doctorId: doctor.id,
      appointmentDate,
      timeSlot,
      studentName,
      studentNpm,
      faculty,
      programStudi,
      studentEmail,
      phoneNumber,
      visitPurpose,
      reasonForVisit,
    });

    if (!result.ok) {
      setError(result.error);
      setIsSubmitting(false);
      return;
    }

    saveStudentProfile({
      studentName,
      studentNpm,
      email: studentEmail,
      faculty,
      programStudi,
      phoneNumber,
    });

    router.push(
      `/book/confirmation/${encodeURIComponent(result.appointment.booking_code)}`
    );
  };

  return (
    <div className="anim-enter px-4 pt-3 pb-24 space-y-5">
      {error ? (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-3 flex items-start gap-2.5 text-rose-800 text-[13px]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <span>{error}</span>
        </div>
      ) : null}

      <section className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_1px_4px_rgba(15,23,42,0.04)] p-5 space-y-4">
        <h2 className="text-[18px] leading-[1.3] font-bold text-[var(--color-text-main)]">
          Ringkasan Janji Temu
        </h2>

        <div className="divide-y divide-[var(--color-border)] text-[14px]">
          <div className="pb-3 flex items-center justify-between gap-3">
            <span className="text-[var(--color-text-muted)]">Dokter</span>
            <span className="font-semibold text-[var(--color-text-main)] text-right">
              {doctor.name}
            </span>
          </div>
          <div className="py-3 flex items-center justify-between gap-3">
            <span className="text-[var(--color-text-muted)]">Spesialisasi</span>
            <span className="font-medium text-[var(--color-text-main)] text-right">
              {doctor.specialization}
            </span>
          </div>
          <div className="py-3 flex items-center justify-between gap-3">
            <span className="text-[var(--color-text-muted)]">Tanggal</span>
            <span className="font-medium text-[var(--color-text-main)] text-right tabular-nums">
              {formatDisplayDate(appointmentDate)}
            </span>
          </div>
          <div className="py-3 flex items-center justify-between gap-3">
            <span className="text-[var(--color-text-muted)]">Waktu</span>
            <span className="font-medium text-[var(--color-text-main)] text-right tabular-nums">
              {formatTimeRange(timeSlot)}
            </span>
          </div>
          <div className="py-3 flex items-center justify-between gap-3">
            <span className="text-[var(--color-text-muted)]">Lokasi</span>
            <span className="font-medium text-[var(--color-text-main)] text-right">
              {doctor.clinic_location}
            </span>
          </div>
          <div className="py-3 flex items-center justify-between gap-3">
            <span className="text-[var(--color-text-muted)]">Nama Pasien</span>
            <span className="font-semibold text-[var(--color-text-main)] text-right">
              {studentName}
            </span>
          </div>
          <div className="py-3 flex items-center justify-between gap-3">
            <span className="text-[var(--color-text-muted)]">
              Student ID (NPM)
            </span>
            <span className="font-semibold text-[var(--color-text-main)] text-right tabular-nums">
              {studentNpm}
            </span>
          </div>
          <div className="py-3 flex items-center justify-between gap-3">
            <span className="text-[var(--color-text-muted)]">Fakultas</span>
            <span className="font-medium text-[var(--color-text-main)] text-right">
              {faculty}
            </span>
          </div>
          <div className="py-3 flex items-center justify-between gap-3">
            <span className="text-[var(--color-text-muted)]">
              Program Studi
            </span>
            <span className="font-medium text-[var(--color-text-main)] text-right">
              {programStudi}
            </span>
          </div>
          <div className="pt-3 flex items-center justify-between gap-3">
            <span className="text-[var(--color-text-muted)]">Keperluan</span>
            <span className="font-medium text-[var(--color-text-main)] text-right">
              {visitPurpose}
            </span>
          </div>
        </div>
      </section>

      <button
        type="button"
        disabled={isSubmitting}
        onClick={handleConfirm}
        className="w-full min-h-[48px] px-5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] disabled:opacity-60 text-white text-[15px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 transition-transform duration-150 active:scale-[0.98]"
      >
        <Check className="w-4 h-4" />
        <span>
          {isSubmitting ? "Mengonfirmasi..." : "Confirm Appointment"}
        </span>
      </button>
    </div>
  );
}
