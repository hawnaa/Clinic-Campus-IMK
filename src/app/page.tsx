import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BookOpen,
  CalendarCheck,
  CalendarPlus,
  ChevronRight,
  Search,
  Stethoscope,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getStudentSession } from "@/lib/auth";
import {
  formatShortDate,
  getDoctorInitials,
  getJakartaTodayISO,
  getReminderTag,
} from "@/lib/clinic-utils";
import { BottomNav } from "@/components/BottomNav";
import { HomeGreeting } from "@/components/HomeGreeting";
import {
  NotificationBellButton,
  type UpcomingReminderItem,
} from "@/components/NotificationBellButton";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getStudentSession();
  if (!session) {
    redirect("/login");
  }

  const supabase = await createClient();
  const todayIso = getJakartaTodayISO();

  const [doctorsRes, upcomingRes] = await Promise.all([
    supabase
      .from("doctors")
      .select("*")
      .eq("is_active", true)
      .order("id", { ascending: true })
      .limit(3),
    supabase
      .from("appointments")
      .select("*, doctor:doctors(*)")
      .eq("status", "confirmed")
      .gte("appointment_date", todayIso)
      .order("appointment_date", { ascending: true })
      .order("time_slot", { ascending: true })
      .limit(5),
  ]);

  const doctorsToday = doctorsRes.data ?? [];
  const upcomingRows = upcomingRes.data ?? [];
  const upcoming = upcomingRows[0] ?? null;
  const reminders: UpcomingReminderItem[] = upcomingRows.map((row) => ({
    id: row.id,
    bookingCode: row.booking_code,
    doctorName: row.doctor?.name ?? "Campus Doctor",
    clinicLocation: row.doctor?.clinic_location ?? "Campus Clinic",
    appointmentDate: row.appointment_date,
    timeSlot: row.time_slot,
  }));
  const upcomingTag = upcoming
    ? getReminderTag(upcoming.appointment_date, todayIso)
    : null;
  const firstName = session.fullName.split(" ")[0];

  return (
    <>
      <main className="anim-enter flex-1 px-4 pt-5 pb-24 space-y-5">
        <header className="flex items-start justify-between gap-3">
          <HomeGreeting initialName={firstName} />
          <NotificationBellButton reminders={reminders} todayIso={todayIso} />
        </header>

        <section
          aria-label="Banner Klinik"
          className="bg-[var(--color-primary)] text-white rounded-2xl p-4 flex items-center justify-between gap-3 shadow-sm"
        >
          <div className="space-y-3 min-w-0">
            <h2 className="text-[17px] leading-[1.3] font-bold tracking-tight">
              Kesehatanmu Prioritas Kami
            </h2>
            <Link
              href="/doctors"
              className="min-h-[40px] px-4 rounded-full bg-white text-[var(--color-primary)] text-[13px] font-bold whitespace-nowrap shrink-0 inline-flex items-center justify-center transition-transform duration-150 active:scale-[0.98]"
            >
              Book Appointment
            </Link>
          </div>
          <div className="w-20 h-20 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
            <Stethoscope className="w-10 h-10 text-white" />
          </div>
        </section>

        <section aria-label="Layanan Cepat" className="space-y-2.5">
          <h2 className="text-[16px] leading-[1.3] font-bold tracking-tight text-[var(--color-text-main)]">
            Layanan Cepat
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/doctors"
              className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_1px_4px_rgba(15,23,42,0.04)] p-3.5 flex items-center gap-3 transition-transform duration-150 active:scale-[0.98] hover:border-[var(--color-primary)]/40"
            >
              <div className="w-10 h-10 rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)] flex items-center justify-center shrink-0">
                <CalendarPlus className="w-5 h-5" />
              </div>
              <span className="text-[13px] leading-[1.3] font-semibold text-[var(--color-text-main)]">
                Book Appointment
              </span>
            </Link>

            <Link
              href="/doctors?focus=search"
              className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_1px_4px_rgba(15,23,42,0.04)] p-3.5 flex items-center gap-3 transition-transform duration-150 active:scale-[0.98] hover:border-[var(--color-primary)]/40"
            >
              <div className="w-10 h-10 rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)] flex items-center justify-center shrink-0">
                <Search className="w-5 h-5" />
              </div>
              <span className="text-[13px] leading-[1.3] font-semibold text-[var(--color-text-main)]">
                Find a Doctor
              </span>
            </Link>

            <Link
              href="/appointments"
              className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_1px_4px_rgba(15,23,42,0.04)] p-3.5 flex items-center gap-3 transition-transform duration-150 active:scale-[0.98] hover:border-[var(--color-primary)]/40"
            >
              <div className="w-10 h-10 rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)] flex items-center justify-center shrink-0">
                <CalendarCheck className="w-5 h-5" />
              </div>
              <span className="text-[13px] leading-[1.3] font-semibold text-[var(--color-text-main)]">
                My Appointments
              </span>
            </Link>

            <Link
              href="/health-tips"
              className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_1px_4px_rgba(15,23,42,0.04)] p-3.5 flex items-center gap-3 transition-transform duration-150 active:scale-[0.98] hover:border-[var(--color-primary)]/40"
            >
              <div className="w-10 h-10 rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)] flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <span className="text-[13px] leading-[1.3] font-semibold text-[var(--color-text-main)]">
                Health Tips
              </span>
            </Link>
          </div>
        </section>

        {upcoming ? (
          <section aria-label="Janji Temu Terdekat" className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-[var(--color-text-main)]">
                Jadwal Konsultasi Terdekat
              </h2>
              <Link
                href="/appointments"
                className="text-[12px] font-semibold text-[var(--color-primary)]"
              >
                Lihat semua
              </Link>
            </div>
            <Link
              href="/appointments"
              className="block bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_1px_4px_rgba(15,23,42,0.04)] p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold tabular-nums">
                    Confirmed • {upcoming.booking_code}
                  </span>
                  {upcomingTag ? (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)] text-[11px] font-bold">
                      Pengingat {upcomingTag}
                    </span>
                  ) : null}
                </div>
                <span className="text-[12px] font-semibold text-[var(--color-text-muted)] tabular-nums shrink-0">
                  {formatShortDate(upcoming.appointment_date)} •{" "}
                  {upcoming.time_slot}
                </span>
              </div>
              <p className="text-[14px] font-bold text-[var(--color-text-main)] mt-2">
                {upcoming.doctor?.name ?? "Campus Doctor"}
              </p>
              <p className="text-[12px] text-[var(--color-text-muted)]">
                {upcoming.doctor?.clinic_location}
              </p>
            </Link>
          </section>
        ) : null}

        <section aria-label="Dokter Praktik Hari Ini" className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] leading-[1.3] font-bold tracking-tight text-[var(--color-text-main)]">
              Dokter Praktik Hari Ini
            </h2>
            <Link
              href="/doctors"
              className="text-[12px] font-semibold text-[var(--color-primary)]"
            >
              Lihat semua
            </Link>
          </div>
          <div className="space-y-2.5">
            {doctorsToday.map((doc) => (
              <Link
                key={doc.id}
                href={`/doctors/${doc.id}`}
                className="flex items-center gap-3 bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_1px_4px_rgba(15,23,42,0.04)] p-3.5 transition-transform duration-150 active:scale-[0.99]"
              >
                <div className="w-12 h-12 rounded-xl bg-slate-200/80 text-[var(--color-text-main)] font-bold text-[14px] flex items-center justify-center shrink-0">
                  {getDoctorInitials(doc.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-[14px] font-bold text-[var(--color-text-main)] truncate">
                    {doc.name}
                  </h3>
                  <p className="text-[12px] font-medium text-[var(--color-primary)] truncate">
                    {doc.specialization}
                  </p>
                  <p className="text-[12px] text-[var(--color-text-muted)] tabular-nums truncate">
                    {doc.practice_hours} • {doc.clinic_location}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--color-text-muted)] shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      </main>
      <BottomNav />
    </>
  );
}
