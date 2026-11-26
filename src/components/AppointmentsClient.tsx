"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Calendar,
  Check,
  MapPin,
  RefreshCw,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Tables } from "@/types/database.types";
import {
  type DayOption,
  formatDisplayDate,
  formatTimeRange,
  getReminderTag,
  TIME_SLOTS,
} from "@/lib/clinic-utils";
import {
  cancelAppointmentAction,
  rescheduleAppointmentAction,
} from "@/app/actions";

export interface AppointmentItem extends Tables<"appointments"> {
  doctor: Tables<"doctors"> | null;
}

interface AppointmentsClientProps {
  initialAppointments: AppointmentItem[];
  days: DayOption[];
}

export function AppointmentsClient({
  initialAppointments,
  days,
}: AppointmentsClientProps) {
  const router = useRouter();
  const [appointments, setAppointments] =
    useState<AppointmentItem[]>(initialAppointments);
  const [filterTab, setFilterTab] = useState<"active" | "cancelled">("active");

  const [cancelTarget, setCancelTarget] = useState<AppointmentItem | null>(
    null
  );
  const [isCancelling, setIsCancelling] = useState(false);

  const [rescheduleTarget, setRescheduleTarget] =
    useState<AppointmentItem | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState<string>(
    days[0]?.iso ?? ""
  );
  const [rescheduleSlot, setRescheduleSlot] = useState<string>("");
  const [bookedSlotsForSheet, setBookedSlotsForSheet] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [isRescheduling, setIsRescheduling] = useState(false);

  const [feedbackError, setFeedbackError] = useState("");
  const [feedbackSuccess, setFeedbackSuccess] = useState("");

  const filteredList = useMemo(() => {
    if (filterTab === "active") {
      return appointments.filter((a) => a.status === "confirmed");
    }
    return appointments.filter((a) => a.status === "cancelled");
  }, [appointments, filterTab]);

  const loadSlotsForDate = useCallback(
    async (doctorId: number, dateIso: string, excludeAppointmentId: string) => {
      setLoadingSlots(true);
      const supabase = createClient();
      const { data } = await supabase
        .from("appointments")
        .select("id, time_slot")
        .eq("doctor_id", doctorId)
        .eq("appointment_date", dateIso)
        .eq("status", "confirmed");

      const taken = (data ?? [])
        .filter((row) => row.id !== excludeAppointmentId)
        .map((row) => row.time_slot);
      setBookedSlotsForSheet(taken);
      setLoadingSlots(false);
    },
    []
  );

  const openRescheduleSheet = (item: AppointmentItem) => {
    setFeedbackError("");
    setFeedbackSuccess("");
    setRescheduleTarget(item);
    const defaultDate = days.some((d) => d.iso === item.appointment_date)
      ? item.appointment_date
      : days[0]?.iso ?? item.appointment_date;
    setRescheduleDate(defaultDate);
    setRescheduleSlot("");
    void loadSlotsForDate(item.doctor_id, defaultDate, item.id);
  };

  const handleSelectRescheduleDate = (dateIso: string) => {
    if (!rescheduleTarget) return;
    setRescheduleDate(dateIso);
    setRescheduleSlot("");
    void loadSlotsForDate(
      rescheduleTarget.doctor_id,
      dateIso,
      rescheduleTarget.id
    );
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget || isCancelling) return;
    setIsCancelling(true);
    setFeedbackError("");

    const res = await cancelAppointmentAction(cancelTarget.id);
    if (!res.ok) {
      setFeedbackError(res.error);
      setIsCancelling(false);
      return;
    }

    setAppointments((prev) =>
      prev.map((a) =>
        a.id === cancelTarget.id ? { ...a, status: "cancelled" } : a
      )
    );
    setFeedbackSuccess(
      `Janji ${cancelTarget.booking_code} dibatalkan dan slot waktu kembali tersedia.`
    );
    setCancelTarget(null);
    setIsCancelling(false);
    router.refresh();
  };

  const handleConfirmReschedule = async () => {
    if (
      !rescheduleTarget ||
      !rescheduleDate ||
      !rescheduleSlot ||
      isRescheduling
    )
      return;
    setIsRescheduling(true);
    setFeedbackError("");

    const res = await rescheduleAppointmentAction(
      rescheduleTarget.id,
      rescheduleDate,
      rescheduleSlot
    );

    if (!res.ok) {
      setFeedbackError(res.error);
      setIsRescheduling(false);
      return;
    }

    setAppointments((prev) =>
      prev.map((a) =>
        a.id === rescheduleTarget.id
          ? {
              ...a,
              appointment_date: res.appointment.appointment_date,
              time_slot: res.appointment.time_slot,
            }
          : a
      )
    );
    setFeedbackSuccess(
      `Janji ${rescheduleTarget.booking_code} diubah ke ${formatDisplayDate(res.appointment.appointment_date)} (${res.appointment.time_slot}).`
    );
    setRescheduleTarget(null);
    setIsRescheduling(false);
    router.refresh();
  };

  return (
    <>
      <div className="anim-enter px-4 pt-3 pb-24 space-y-4">
        <div
        className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-slate-200/70"
        role="tablist"
        aria-label="Filter status janji temu"
      >
        <button
          type="button"
          role="tab"
          aria-selected={filterTab === "active"}
          onClick={() => setFilterTab("active")}
          className={`min-h-[44px] rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center transition-transform duration-150 active:scale-[0.98] ${
            filterTab === "active"
              ? "bg-[var(--color-surface)] text-[var(--color-text-main)] shadow-xs"
              : "text-[var(--color-text-muted)]"
          }`}
        >
          Active
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filterTab === "cancelled"}
          onClick={() => setFilterTab("cancelled")}
          className={`min-h-[44px] rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center transition-transform duration-150 active:scale-[0.98] ${
            filterTab === "cancelled"
              ? "bg-[var(--color-surface)] text-[var(--color-text-main)] shadow-xs"
              : "text-[var(--color-text-muted)]"
          }`}
        >
          Cancelled
        </button>
      </div>

      {feedbackError ? (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-3 flex items-start gap-2 text-rose-800 text-[13px]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <span>{feedbackError}</span>
        </div>
      ) : null}

      {feedbackSuccess ? (
        <div
          role="status"
          className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-3 text-emerald-800 text-[13px] font-medium"
        >
          {feedbackSuccess}
        </div>
      ) : null}

      {filteredList.length === 0 ? (
        <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_1px_4px_rgba(15,23,42,0.04)] p-6 text-center space-y-3">
          <p className="text-[15px] font-bold text-[var(--color-text-main)]">
            {filterTab === "active"
              ? "Belum ada janji temu aktif"
              : "Belum ada janji temu dibatalkan"}
          </p>
          <p className="text-[13px] text-[var(--color-text-muted)]">
            {filterTab === "active"
              ? "Pilih dokter di Campus Clinic untuk menjadwalkan konsultasi."
              : "Riwayat pembatalan akan ditampilkan di sini."}
          </p>
          {filterTab === "active" ? (
            <Link
              href="/doctors"
              className="min-h-[44px] px-5 rounded-full bg-[var(--color-primary)] text-white text-[14px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center"
            >
              Book Appointment
            </Link>
          ) : null}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredList.map((item) => {
            const isConfirmed = item.status === "confirmed";
            const todayIso = days[0]?.iso ?? "";
            const reminderTag = isConfirmed
              ? getReminderTag(item.appointment_date, todayIso)
              : null;
            return (
              <article
                key={item.id}
                className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_1px_4px_rgba(15,23,42,0.04)] p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] leading-none font-semibold tabular-nums ${
                      isConfirmed
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {isConfirmed ? <Check className="w-3.5 h-3.5" /> : null}
                    <span>
                      {isConfirmed ? "Confirmed" : "Cancelled"} • {item.booking_code}
                    </span>
                  </div>
                  {reminderTag ? (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)] text-[11px] font-bold">
                      {reminderTag}
                    </span>
                  ) : null}
                </div>

                <div>
                  <h2 className="text-[16px] leading-[1.3] font-bold text-[var(--color-text-main)]">
                    {item.doctor?.name ?? "Campus Doctor"}
                  </h2>
                  <p className="text-[13px] text-[var(--color-text-muted)] mt-0.5">
                    {item.doctor?.specialization ?? "General Practice"} •{" "}
                    {item.student_name}
                  </p>
                </div>

                <div className="space-y-1.5 text-[13px] text-[var(--color-text-muted)]">
                  <div className="flex items-center gap-2 tabular-nums">
                    <Calendar className="w-4 h-4 text-[var(--color-text-muted)] shrink-0" />
                    <span>
                      {formatDisplayDate(item.appointment_date)} •{" "}
                      {formatTimeRange(item.time_slot)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[var(--color-text-muted)] shrink-0" />
                    <span className="truncate">
                      {item.doctor?.clinic_location ?? "Campus Clinic"}
                    </span>
                  </div>
                </div>

                {isConfirmed ? (
                  <div className="pt-1 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => openRescheduleSheet(item)}
                      className="flex-1 min-h-[44px] px-3 rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)] text-[13px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5 transition-transform duration-150 active:scale-[0.98]"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Reschedule
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFeedbackError("");
                        setFeedbackSuccess("");
                        setCancelTarget(item);
                      }}
                      className="flex-1 min-h-[44px] px-3 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[13px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center transition-transform duration-150 active:scale-[0.98]"
                    >
                      Batalkan Janji Temu
                    </button>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}

      </div>

      {cancelTarget ? (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-dialog-title"
        >
          <div className="anim-enter w-full max-w-[360px] bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3
                id="cancel-dialog-title"
                className="text-[17px] font-bold text-[var(--color-text-main)]"
              >
                Batalkan Janji Temu?
              </h3>
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                aria-label="Tutup"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-[var(--color-text-muted)] hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-[14px] leading-[1.55] text-[var(--color-text-muted)]">
              Kode booking{" "}
              <span className="font-semibold text-[var(--color-text-main)] tabular-nums">
                {cancelTarget.booking_code}
              </span>{" "}
              akan dibatalkan dan slot pukul{" "}
              <span className="font-semibold text-[var(--color-text-main)] tabular-nums">
                {cancelTarget.time_slot}
              </span>{" "}
              akan otomatis dibuka kembali.
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="min-h-[44px] px-4 rounded-full bg-slate-100 text-[var(--color-text-main)] text-[14px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center"
              >
                Kembali
              </button>
              <button
                type="button"
                disabled={isCancelling}
                onClick={handleConfirmCancel}
                className="min-h-[44px] px-4 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-[14px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center"
              >
                {isCancelling ? "Membatalkan..." : "Ya, Batalkan"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {rescheduleTarget ? (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reschedule-dialog-title"
        >
          <div className="anim-enter w-full max-w-[380px] bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-xl p-5 space-y-4 max-h-[85dvh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3
                  id="reschedule-dialog-title"
                  className="text-[16px] font-bold text-[var(--color-text-main)]"
                >
                  Ubah Jadwal Konsultasi
                </h3>
                <p className="text-[12px] text-[var(--color-text-muted)] truncate">
                  {rescheduleTarget.doctor?.name} •{" "}
                  {rescheduleTarget.booking_code}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                aria-label="Tutup"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-[var(--color-text-muted)] hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {days.map((day) => {
                const isSelected = day.iso === rescheduleDate;
                return (
                  <button
                    key={day.iso}
                    type="button"
                    onClick={() => handleSelectRescheduleDate(day.iso)}
                    className={`min-w-[58px] min-h-[60px] px-2 py-1.5 rounded-2xl border flex flex-col items-center justify-center gap-0.5 shrink-0 ${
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
                  </button>
                );
              })}
            </div>

            {loadingSlots ? (
              <div className="grid grid-cols-3 gap-2">
                {TIME_SLOTS.slice(0, 6).map((slot) => (
                  <div
                    key={slot}
                    className="h-[44px] rounded-xl bg-slate-200/70"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {TIME_SLOTS.map((slot) => {
                  const isTaken = bookedSlotsForSheet.includes(slot);
                  const isCurrentSlot =
                    rescheduleDate === rescheduleTarget.appointment_date &&
                    slot === rescheduleTarget.time_slot;
                  const disabled = isTaken || isCurrentSlot;
                  const isSelected = rescheduleSlot === slot && !disabled;

                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={disabled}
                      onClick={() => setRescheduleSlot(slot)}
                      className={`min-h-[44px] px-2 rounded-xl border text-[13px] font-semibold tabular-nums whitespace-nowrap shrink-0 inline-flex items-center justify-center ${
                        disabled
                          ? "bg-[#E2E8F0] border-slate-300/70 text-slate-400 line-through cursor-not-allowed"
                          : isSelected
                          ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white"
                          : "bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-text-main)]"
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              disabled={!rescheduleSlot || isRescheduling}
              onClick={handleConfirmReschedule}
              className="w-full min-h-[48px] px-5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white text-[14px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center"
            >
              {isRescheduling ? "Menyimpan..." : "Konfirmasi Jadwal Baru"}
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
