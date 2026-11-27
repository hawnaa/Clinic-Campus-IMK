"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Calendar } from "lucide-react";
import type { Tables } from "@/types/database.types";
import {
  FACULTIES,
  FACULTY_PROGRAMS,
  formatShortDate,
  getProgramsForFaculty,
  VISIT_PURPOSES,
} from "@/lib/clinic-utils";
import { studentInfoSchema, type StudentInfoValues } from "@/lib/schemas";
import type { StudentSession } from "@/lib/auth";

interface StudentInfoFormClientProps {
  doctor: Tables<"doctors">;
  appointmentDate: string;
  timeSlot: string;
  session: StudentSession | null;
}

type FieldErrors = Partial<Record<keyof StudentInfoValues, string>>;

const subscribeNoop = () => () => {};
const getStorageSnapshot = (): string | null => {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem("campus_clinic_student_profile");
  } catch {
    return null;
  }
};
const getServerSnapshot = (): string | null => null;

function resolveValidFaculty(raw?: string): string {
  if (raw && FACULTIES.includes(raw)) return raw;
  return FACULTY_PROGRAMS[0].faculty;
}

function resolveValidProgram(faculty: string, raw?: string): string {
  const list = getProgramsForFaculty(faculty);
  if (raw && list.includes(raw)) return raw;
  return list[0];
}

export function StudentInfoFormClient({
  doctor,
  appointmentDate,
  timeSlot,
  session,
}: StudentInfoFormClientProps) {
  const router = useRouter();
  const savedRaw = useSyncExternalStore(
    subscribeNoop,
    getStorageSnapshot,
    getServerSnapshot
  );

  const savedDefaults = useMemo(() => {
    if (!savedRaw) return {};
    try {
      return JSON.parse(savedRaw) as {
        studentName?: string;
        studentNpm?: string;
        email?: string;
        faculty?: string;
        programStudi?: string;
        phoneNumber?: string;
      };
    } catch {
      return {};
    }
  }, [savedRaw]);

  const [edits, setEdits] = useState<Partial<StudentInfoValues>>({});

  const resolvedFaculty = resolveValidFaculty(
    edits.faculty ?? savedDefaults.faculty ?? session?.faculty
  );
  const availablePrograms = useMemo(
    () => getProgramsForFaculty(resolvedFaculty),
    [resolvedFaculty]
  );
  const resolvedProgram = resolveValidProgram(
    resolvedFaculty,
    edits.programStudi ?? savedDefaults.programStudi ?? session?.programStudi
  );

  const values: StudentInfoValues = useMemo(
    () => ({
      studentName:
        edits.studentName ??
        session?.fullName ??
        savedDefaults.studentName ??
        "",
      studentNpm:
        edits.studentNpm ??
        session?.studentNpm ??
        savedDefaults.studentNpm ??
        "",
      faculty: resolvedFaculty,
      programStudi: resolvedProgram,
      studentEmail:
        edits.studentEmail ??
        session?.email ??
        savedDefaults.email ??
        "",
      phoneNumber:
        edits.phoneNumber ??
        session?.phoneNumber ??
        savedDefaults.phoneNumber ??
        "",
      visitPurpose: edits.visitPurpose ?? VISIT_PURPOSES[0],
      reasonForVisit: edits.reasonForVisit ?? "",
    }),
    [edits, session, savedDefaults, resolvedFaculty, resolvedProgram]
  );

  const [touched, setTouched] = useState<
    Partial<Record<keyof StudentInfoValues, boolean>>
  >({});

  const validation = useMemo(() => {
    const parsed = studentInfoSchema.safeParse(values);
    if (parsed.success) {
      return { valid: true as const, errors: {} as FieldErrors };
    }
    const fieldErrors: FieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof StudentInfoValues | undefined;
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return { valid: false as const, errors: fieldErrors };
  }, [values]);

  const updateField = <K extends keyof StudentInfoValues>(
    field: K,
    value: StudentInfoValues[K]
  ) => {
    setEdits((prev) => ({ ...prev, [field]: value }));
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleFacultyChange = (nextFaculty: string) => {
    const firstProgram = getProgramsForFaculty(nextFaculty)[0];
    setEdits((prev) => ({
      ...prev,
      faculty: nextFaculty,
      programStudi: firstProgram,
    }));
    setTouched((prev) => ({ ...prev, faculty: true, programStudi: true }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({
      studentName: true,
      studentNpm: true,
      faculty: true,
      programStudi: true,
      studentEmail: true,
      phoneNumber: true,
      visitPurpose: true,
    });

    if (!validation.valid) return;

    const params = new URLSearchParams({
      date: appointmentDate,
      slot: timeSlot,
      name: values.studentName.trim(),
      npm: values.studentNpm.trim(),
      faculty: values.faculty.trim(),
      prodi: values.programStudi.trim(),
      email: values.studentEmail.trim(),
      phone: values.phoneNumber.trim(),
      purpose: values.visitPurpose.trim(),
      notes: (values.reasonForVisit ?? "").trim(),
    });

    router.push(`/book/${doctor.id}/review?${params.toString()}`);
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="anim-enter px-4 pt-3 pb-24 space-y-4">
      <div className="bg-[var(--color-primary-soft)] rounded-2xl px-3.5 py-2.5 flex items-center gap-2 text-[13px] font-semibold text-[var(--color-text-main)] tabular-nums">
        <Calendar className="w-4 h-4 text-[var(--color-primary)] shrink-0" />
        <span className="truncate">
          {doctor.name} • {formatShortDate(appointmentDate)} ({timeSlot})
        </span>
      </div>

      <section className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_1px_4px_rgba(15,23,42,0.04)] p-4 space-y-3.5">
        <div className="space-y-1">
          <label
            htmlFor="studentName"
            className="block text-[13px] font-semibold text-[var(--color-text-main)]"
          >
            Nama Lengkap Mahasiswa <span className="text-rose-500">*</span>
          </label>
          <input
            id="studentName"
            type="text"
            value={values.studentName}
            onChange={(e) => updateField("studentName", e.target.value)}
            placeholder="Andi Pratama"
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--color-bg-app)] border border-[var(--color-border)] text-[15px] text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
          />
          {touched.studentName && validation.errors.studentName ? (
            <p className="text-[12px] text-rose-600 font-medium">
              {validation.errors.studentName}
            </p>
          ) : null}
        </div>

        <div className="space-y-1">
          <label
            htmlFor="studentNpm"
            className="block text-[13px] font-semibold text-[var(--color-text-main)]"
          >
            Student ID (NPM) <span className="text-rose-500">*</span>
          </label>
          <input
            id="studentNpm"
            type="text"
            inputMode="numeric"
            maxLength={15}
            value={values.studentNpm}
            onChange={(e) =>
              updateField("studentNpm", e.target.value.replace(/\D/g, ""))
            }
            placeholder="51423456"
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--color-bg-app)] border border-[var(--color-border)] text-[15px] tabular-nums text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
          />
          {touched.studentNpm && validation.errors.studentNpm ? (
            <p className="text-[12px] text-rose-600 font-medium">
              {validation.errors.studentNpm}
            </p>
          ) : (
            <p className="text-[12px] text-[var(--color-text-muted)]">
              Gunakan 8–15 digit Nomor Pokok Mahasiswa aktif.
            </p>
          )}
        </div>

        <div className="space-y-1">
          <label
            htmlFor="faculty"
            className="block text-[13px] font-semibold text-[var(--color-text-main)]"
          >
            Fakultas <span className="text-rose-500">*</span>
          </label>
          <select
            id="faculty"
            value={values.faculty}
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
            htmlFor="programStudi"
            className="block text-[13px] font-semibold text-[var(--color-text-main)]"
          >
            Program Studi <span className="text-rose-500">*</span>
          </label>
          <select
            id="programStudi"
            value={values.programStudi}
            onChange={(e) => updateField("programStudi", e.target.value)}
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
            htmlFor="studentEmail"
            className="block text-[13px] font-semibold text-[var(--color-text-main)]"
          >
            Email Mahasiswa <span className="text-rose-500">*</span>
          </label>
          <input
            id="studentEmail"
            type="email"
            value={values.studentEmail}
            onChange={(e) => updateField("studentEmail", e.target.value)}
            placeholder="andi@student.gunadarma.ac.id"
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--color-bg-app)] border border-[var(--color-border)] text-[15px] text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
          />
          {touched.studentEmail && validation.errors.studentEmail ? (
            <p className="text-[12px] text-rose-600 font-medium">
              {validation.errors.studentEmail}
            </p>
          ) : null}
        </div>

        <div className="space-y-1">
          <label
            htmlFor="phoneNumber"
            className="block text-[13px] font-semibold text-[var(--color-text-main)]"
          >
            Nomor WhatsApp / HP <span className="text-rose-500">*</span>
          </label>
          <input
            id="phoneNumber"
            type="tel"
            inputMode="numeric"
            maxLength={15}
            value={values.phoneNumber}
            onChange={(e) =>
              updateField("phoneNumber", e.target.value.replace(/\D/g, ""))
            }
            placeholder="081234567890"
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--color-bg-app)] border border-[var(--color-border)] text-[15px] tabular-nums text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
          />
          {touched.phoneNumber && validation.errors.phoneNumber ? (
            <p className="text-[12px] text-rose-600 font-medium">
              {validation.errors.phoneNumber}
            </p>
          ) : null}
        </div>

        <div className="space-y-1">
          <label
            htmlFor="visitPurpose"
            className="block text-[13px] font-semibold text-[var(--color-text-main)]"
          >
            Keperluan Kunjungan <span className="text-rose-500">*</span>
          </label>
          <select
            id="visitPurpose"
            value={values.visitPurpose}
            onChange={(e) => updateField("visitPurpose", e.target.value)}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--color-bg-app)] border border-[var(--color-border)] text-[15px] text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
          >
            {VISIT_PURPOSES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="reasonForVisit"
            className="block text-[13px] font-semibold text-[var(--color-text-main)]"
          >
            Catatan Tambahan (Opsional)
          </label>
          <input
            id="reasonForVisit"
            type="text"
            value={values.reasonForVisit ?? ""}
            onChange={(e) => updateField("reasonForVisit", e.target.value)}
            placeholder="Demam ringan sejak kemarin sore"
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--color-bg-app)] border border-[var(--color-border)] text-[15px] text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
          />
        </div>
      </section>

      <button
        type="submit"
        disabled={!validation.valid}
        className="w-full min-h-[48px] px-5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white text-[14px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 transition-transform duration-150 active:scale-[0.98]"
      >
        <span>Tinjau Konfirmasi Janji Temu</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </form>
  );
}
