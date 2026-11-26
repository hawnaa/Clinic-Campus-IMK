"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, Calendar, MapPin, X } from "lucide-react";
import {
  formatShortDate,
  formatTimeRange,
  getReminderTag,
} from "@/lib/clinic-utils";

export interface UpcomingReminderItem {
  id: string;
  bookingCode: string;
  doctorName: string;
  clinicLocation: string;
  appointmentDate: string;
  timeSlot: string;
}

interface NotificationBellButtonProps {
  reminders: UpcomingReminderItem[];
  todayIso: string;
}

export function NotificationBellButton({
  reminders,
  todayIso,
}: NotificationBellButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Notifikasi pengingat janji temu"
        className="relative min-h-[44px] min-w-[44px] rounded-xl inline-flex items-center justify-center text-[var(--color-text-main)] hover:bg-black/[0.04] transition-transform duration-150 active:scale-[0.98]"
      >
        <Bell className="w-5 h-5" />
        {reminders.length > 0 ? (
          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-600 text-white text-[10px] leading-none font-bold tabular-nums inline-flex items-center justify-center absolute top-1.5 right-1.5">
            {reminders.length}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Pengingat Janji Temu"
        >
          <div className="anim-enter w-full max-w-[370px] bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-xl p-5 space-y-4 max-h-[82dvh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-[16px] font-bold text-[var(--color-text-main)]">
                  Pengingat Janji Temu
                </h2>
                <p className="text-[12px] text-[var(--color-text-muted)]">
                  Jadwal konsultasi aktif Anda di Campus Clinic
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup notifikasi"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-[var(--color-text-muted)] hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {reminders.length > 0 ? (
              <div className="space-y-2.5">
                {reminders.map((item) => {
                  const tag = getReminderTag(item.appointmentDate, todayIso);
                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-[var(--color-bg-app)] border border-[var(--color-border)] p-3.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full tabular-nums">
                          {item.bookingCode}
                        </span>
                        {tag ? (
                          <span className="text-[11px] font-bold text-[var(--color-primary)] bg-[var(--color-primary-soft)] px-2.5 py-1 rounded-full">
                            {tag}
                          </span>
                        ) : null}
                      </div>
                      <p className="text-[14px] font-bold text-[var(--color-text-main)]">
                        {item.doctorName}
                      </p>
                      <p className="text-[12px] text-[var(--color-text-muted)] flex items-center gap-1.5 tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0" />
                        <span>
                          {formatShortDate(item.appointmentDate)} •{" "}
                          {formatTimeRange(item.timeSlot)}
                        </span>
                      </p>
                      <p className="text-[12px] text-[var(--color-text-muted)] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0" />
                        <span className="truncate">{item.clinicLocation}</span>
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-[14px] text-[var(--color-text-muted)]">
                Belum ada pengingat janji temu aktif saat ini.
              </p>
            )}

            <Link
              href="/appointments"
              onClick={() => setOpen(false)}
              className="w-full min-h-[44px] rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white text-[14px] font-semibold inline-flex items-center justify-center"
            >
              Kelola Janji Saya
            </Link>
          </div>
        </div>
      ) : null}
    </>
  );
}
