"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  GraduationCap,
  LogOut,
  Palette,
  Pencil,
  X,
} from "lucide-react";
import type { StudentSession } from "@/lib/auth";
import {
  FACULTIES,
  FACULTY_PROGRAMS,
  getProgramsForFaculty,
} from "@/lib/clinic-utils";
import {
  type AppPalette,
  loadPalette,
  savePalette,
  saveStudentProfile,
} from "@/lib/student-profile";
import {
  logoutAction,
  sendClinicMessageAction,
  updateStudentProfileAction,
} from "@/app/actions";

interface ProfileClientProps {
  session: StudentSession | null;
}

const subscribeNoop = () => () => {};
const getPaletteSnapshot = (): AppPalette => loadPalette();
const getServerPalette = (): AppPalette => "navy";

function resolveValidFaculty(raw?: string): string {
  if (raw && FACULTIES.includes(raw)) return raw;
  return FACULTY_PROGRAMS[0].faculty;
}

function resolveValidProgram(faculty: string, raw?: string): string {
  const list = getProgramsForFaculty(faculty);
  if (raw && list.includes(raw)) return raw;
  return list[0];
}

export function ProfileClient({ session }: ProfileClientProps) {
  const router = useRouter();
  const storedPalette = useSyncExternalStore(
    subscribeNoop,
    getPaletteSnapshot,
    getServerPalette
  );
  const [paletteOverride, setPaletteOverride] = useState<AppPalette | null>(
    null
  );
  const palette = paletteOverride ?? storedPalette;

  const [profile, setProfile] = useState<StudentSession | null>(session);
  const [editOpen, setEditOpen] = useState(false);

  const [fullName, setFullName] = useState(session?.fullName ?? "");
  const [email, setEmail] = useState(session?.email ?? "");
  const [faculty, setFaculty] = useState(
    resolveValidFaculty(session?.faculty)
  );
  const [programStudi, setProgramStudi] = useState(
    resolveValidProgram(
      resolveValidFaculty(session?.faculty),
      session?.programStudi
    )
  );
  const [phoneNumber, setPhoneNumber] = useState(session?.phoneNumber ?? "");
  const [editError, setEditError] = useState("");
  const [editSaved, setEditSaved] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const availablePrograms = useMemo(
    () => getProgramsForFaculty(faculty),
    [faculty]
  );

  const [message, setMessage] = useState("");
  const [msgError, setMsgError] = useState("");
  const [msgSent, setMsgSent] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const openEditModal = () => {
    const baseFaculty = resolveValidFaculty(profile?.faculty);
    setFullName(profile?.fullName ?? "");
    setEmail(profile?.email ?? "");
    setFaculty(baseFaculty);
    setProgramStudi(resolveValidProgram(baseFaculty, profile?.programStudi));
    setPhoneNumber(profile?.phoneNumber ?? "");
    setEditError("");
    setEditOpen(true);
  };

  const handleFacultyChange = (nextFaculty: string) => {
    setFaculty(nextFaculty);
    setProgramStudi(getProgramsForFaculty(nextFaculty)[0]);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingProfile) return;
    setEditError("");
    setIsSavingProfile(true);

    const res = await updateStudentProfileAction({
      fullName,
      email,
      faculty,
      programStudi,
      phoneNumber,
    });

    setIsSavingProfile(false);

    if (!res.ok) {
      setEditError(res.error);
      return;
    }

    setProfile(res.student);
    saveStudentProfile({
      studentName: res.student.fullName,
      studentNpm: res.student.studentNpm,
      email: res.student.email,
      faculty: res.student.faculty,
      programStudi: res.student.programStudi,
      phoneNumber: res.student.phoneNumber,
    });
    setEditOpen(false);
    setEditSaved(true);
    window.setTimeout(() => setEditSaved(false), 2500);
    router.refresh();
  };

  const handlePaletteChange = (next: AppPalette) => {
    setPaletteOverride(next);
    savePalette(next);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSending) return;
    setMsgError("");
    setMsgSent(false);
    setIsSending(true);

    const res = await sendClinicMessageAction({ message });
    setIsSending(false);

    if (!res.ok) {
      setMsgError(res.error);
      return;
    }

    setMessage("");
    setMsgSent(true);
  };

  return (
    <>
      <div className="anim-enter px-4 pt-3 pb-24 space-y-4">
        <button
          type="button"
          onClick={openEditModal}
          className="w-full text-left bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_1px_4px_rgba(15,23,42,0.04)] p-4 flex items-start gap-3.5 transition-transform duration-150 active:scale-[0.99] hover:border-[var(--color-primary)]/40"
        >
          <div className="w-13 h-13 rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)] flex items-center justify-center shrink-0">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] leading-[1.3] font-bold text-[var(--color-text-main)] truncate">
                {profile ? profile.fullName : "Mahasiswa Aktif"}
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)] text-[11px] font-semibold shrink-0 whitespace-nowrap">
                <Pencil className="w-3 h-3" />
                Edit Profil
              </span>
            </div>
            <p className="text-[12px] font-medium text-[var(--color-text-muted)] tabular-nums truncate">
              {profile ? `NPM ${profile.studentNpm}` : "Ketuk untuk lengkapi profil"}
              {profile?.programStudi ? ` • ${profile.programStudi}` : ""}
            </p>
            <p className="text-[12px] text-[var(--color-text-muted)] truncate">
              {profile?.faculty || "Klinik Campus • Gedung A, Lantai 2"}
            </p>
            <p className="text-[12px] text-[var(--color-text-muted)] tabular-nums">
              Jam Layanan: Senin–Sabtu, 08:00–14:30
            </p>
          </div>
        </button>

        {editSaved ? (
          <div
            role="status"
            className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-[13px] font-semibold text-emerald-800 inline-flex items-center gap-1.5 w-full"
          >
            <Check className="w-4 h-4 shrink-0" />
            Profil mahasiswa berhasil diperbarui.
          </div>
        ) : null}

        <form
          onSubmit={handleSendMessage}
          className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_1px_4px_rgba(15,23,42,0.04)] p-4 space-y-3"
        >
          <div>
            <h3 className="text-[16px] font-bold text-[var(--color-text-main)]">
              Hubungi Klinik
            </h3>
            <p className="text-[13px] text-[var(--color-text-muted)] mt-0.5">
              Punya pertanyaan seputar layanan?
            </p>
          </div>

          <textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tulis pertanyaan atau saran..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--color-bg-app)] border border-[var(--color-border)] text-[15px] text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
          />

          {msgError ? (
            <p className="text-[12px] font-medium text-rose-600">{msgError}</p>
          ) : null}

          {msgSent ? (
            <p className="text-[12px] font-semibold text-emerald-700 inline-flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              Pesan berhasil dikirim ke admin Klinik Kampus.
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isSending || !message.trim()}
            className="w-full min-h-[44px] px-4 rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)] disabled:opacity-50 text-[14px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center transition-transform duration-150 active:scale-[0.98]"
          >
            {isSending ? "Mengirim..." : "Kirim Pesan ke Klinik"}
          </button>
        </form>

        <section className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_1px_4px_rgba(15,23,42,0.04)] p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-[var(--color-primary)]" />
            <h3 className="text-[14px] font-semibold text-[var(--color-text-main)]">
              Tema Warna Aplikasi
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handlePaletteChange("navy")}
              className={`min-h-[44px] px-3 rounded-full border text-[13px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 ${
                palette === "navy"
                  ? "bg-[#3B468E] border-[#3B468E] text-white"
                  : "bg-[var(--color-bg-app)] border-[var(--color-border)] text-[var(--color-text-main)]"
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#3B468E] border border-white/60" />
              Campus Navy
            </button>
            <button
              type="button"
              onClick={() => handlePaletteChange("teal")}
              className={`min-h-[44px] px-3 rounded-full border text-[13px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 ${
                palette === "teal"
                  ? "bg-[#0D9488] border-[#0D9488] text-white"
                  : "bg-[var(--color-bg-app)] border-[var(--color-border)] text-[var(--color-text-main)]"
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#0D9488] border border-white/60" />
              Clinical Teal
            </button>
          </div>
        </section>

        <form action={logoutAction}>
          <button
            type="submit"
            className="w-full min-h-[44px] px-4 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[14px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 transition-transform duration-150 active:scale-[0.98]"
          >
            <LogOut className="w-4 h-4" />
            Keluar Akun
          </button>
        </form>
      </div>

      {editOpen ? (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-title"
        >
          <form
            noValidate
            onSubmit={handleSaveProfile}
            className="anim-enter w-full max-w-[380px] bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-xl p-5 space-y-3.5 max-h-[88dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3
                  id="edit-profile-title"
                  className="text-[17px] font-bold text-[var(--color-text-main)]"
                >
                  Edit Profil Mahasiswa
                </h3>
                {profile?.studentNpm ? (
                  <p className="text-[12px] font-medium text-[var(--color-text-muted)] tabular-nums">
                    NPM {profile.studentNpm}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                aria-label="Tutup edit profil"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-[var(--color-text-muted)] hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {editError ? (
              <div
                role="alert"
                className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-[12px] font-medium text-rose-700"
              >
                {editError}
              </div>
            ) : null}

            <div className="space-y-1">
              <label
                htmlFor="edit-fullname"
                className="block text-[12px] font-semibold text-[var(--color-text-main)]"
              >
                Nama Lengkap <span className="text-rose-500">*</span>
              </label>
              <input
                id="edit-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nama lengkap mahasiswa"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--color-bg-app)] border border-[var(--color-border)] text-[15px] text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="edit-email"
                className="block text-[12px] font-semibold text-[var(--color-text-main)]"
              >
                Email Mahasiswa <span className="text-rose-500">*</span>
              </label>
              <input
                id="edit-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@student.gunadarma.ac.id"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--color-bg-app)] border border-[var(--color-border)] text-[15px] text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="edit-faculty"
                className="block text-[12px] font-semibold text-[var(--color-text-main)]"
              >
                Fakultas <span className="text-rose-500">*</span>
              </label>
              <select
                id="edit-faculty"
                value={faculty}
                onChange={(e) => handleFacultyChange(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--color-bg-app)] border border-[var(--color-border)] text-[15px] text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
              >
                {FACULTIES.map((fac) => (
                  <option key={fac} value={fac}>
                    {fac}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="edit-prodi"
                className="block text-[12px] font-semibold text-[var(--color-text-main)]"
              >
                Program Studi <span className="text-rose-500">*</span>
              </label>
              <select
                id="edit-prodi"
                value={programStudi}
                onChange={(e) => setProgramStudi(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--color-bg-app)] border border-[var(--color-border)] text-[15px] text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
              >
                {availablePrograms.map((prodi) => (
                  <option key={prodi} value={prodi}>
                    {prodi}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="edit-phone"
                className="block text-[12px] font-semibold text-[var(--color-text-main)]"
              >
                Nomor WhatsApp / HP <span className="text-rose-500">*</span>
              </label>
              <input
                id="edit-phone"
                type="tel"
                inputMode="numeric"
                maxLength={15}
                value={phoneNumber}
                onChange={(e) =>
                  setPhoneNumber(e.target.value.replace(/\D/g, ""))
                }
                placeholder="081234567890"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--color-bg-app)] border border-[var(--color-border)] text-[15px] tabular-nums text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="min-h-[44px] px-4 rounded-full bg-slate-100 text-[var(--color-text-main)] text-[14px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSavingProfile}
                className="min-h-[44px] px-4 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] disabled:opacity-60 text-white text-[14px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center"
              >
                {isSavingProfile ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}
