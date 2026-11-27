"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { registerAction } from "@/app/actions";
import { registerSchema } from "@/lib/schemas";
import { saveStudentProfile } from "@/lib/student-profile";

type RegisterFields = "fullName" | "studentNpm" | "email" | "password";
type FieldErrors = Partial<Record<RegisterFields, string>>;

export function RegisterFormClient() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [studentNpm, setStudentNpm] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<RegisterFields, boolean>>>(
    {}
  );
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validation = useMemo(() => {
    const parsed = registerSchema.safeParse({
      fullName,
      studentNpm,
      email,
      password,
    });
    if (parsed.success) {
      return { valid: true as const, errors: {} as FieldErrors };
    }
    const fieldErrors: FieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as RegisterFields | undefined;
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return { valid: false as const, errors: fieldErrors };
  }, [fullName, studentNpm, email, password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({
      fullName: true,
      studentNpm: true,
      email: true,
      password: true,
    });
    if (!validation.valid || isSubmitting) return;

    setServerError("");
    setIsSubmitting(true);

    const res = await registerAction({
      fullName,
      studentNpm,
      email,
      password,
    });

    if (!res.ok) {
      setServerError(res.error);
      setIsSubmitting(false);
      return;
    }

    saveStudentProfile({
      studentName: res.student.fullName,
      studentNpm: res.student.studentNpm,
      email: res.student.email,
      faculty: res.student.faculty,
      programStudi: res.student.programStudi,
      phoneNumber: res.student.phoneNumber,
    });

    router.push("/");
    router.refresh();
  };

  return (
    <div className="anim-enter px-5 pt-4 pb-10 space-y-5">
      <div>
        <h1 className="text-[24px] leading-[1.2] font-bold tracking-tight text-[var(--color-text-main)]">
          Daftar Akun
        </h1>
        <p className="text-[14px] leading-[1.45] text-[var(--color-text-muted)] mt-1">
          Buat akun mahasiswa Campus Clinic
        </p>
      </div>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_4px_16px_rgba(15,23,42,0.06)] p-5 space-y-4"
      >
        {serverError ? (
          <div
            role="alert"
            className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-[13px] text-rose-700 font-medium"
          >
            {serverError}
          </div>
        ) : null}

        <div className="space-y-1.5">
          <label
            htmlFor="reg-name"
            className="block text-[13px] font-semibold text-[var(--color-text-main)]"
          >
            Nama Lengkap <span className="text-rose-500">*</span>
          </label>
          <input
            id="reg-name"
            type="text"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              setTouched((p) => ({ ...p, fullName: true }));
            }}
            onBlur={() => setTouched((p) => ({ ...p, fullName: true }))}
            placeholder="Nama lengkap mahasiswa"
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[var(--color-bg-app)] border border-[var(--color-border)] text-[15px] text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
          />
          {touched.fullName && validation.errors.fullName ? (
            <p className="text-[12px] font-medium text-rose-600">
              {validation.errors.fullName}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="reg-npm"
            className="block text-[13px] font-semibold text-[var(--color-text-main)]"
          >
            Student ID (NPM) <span className="text-rose-500">*</span>
          </label>
          <input
            id="reg-npm"
            type="text"
            inputMode="numeric"
            maxLength={15}
            value={studentNpm}
            onChange={(e) => {
              setStudentNpm(e.target.value.replace(/\D/g, ""));
              setTouched((p) => ({ ...p, studentNpm: true }));
            }}
            onBlur={() => setTouched((p) => ({ ...p, studentNpm: true }))}
            placeholder="8–15 digit NPM aktif"
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[var(--color-bg-app)] border border-[var(--color-border)] text-[15px] tabular-nums text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
          />
          {touched.studentNpm && validation.errors.studentNpm ? (
            <p className="text-[12px] font-medium text-rose-600">
              {validation.errors.studentNpm}
            </p>
          ) : (
            <p className="text-[12px] text-[var(--color-text-muted)]">
              Gunakan 8 digit NPM aktif
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="reg-email"
            className="block text-[13px] font-semibold text-[var(--color-text-main)]"
          >
            Email Mahasiswa <span className="text-rose-500">*</span>
          </label>
          <input
            id="reg-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setTouched((p) => ({ ...p, email: true }));
            }}
            onBlur={() => setTouched((p) => ({ ...p, email: true }))}
            placeholder="nama@student.gunadarma.ac.id"
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[var(--color-bg-app)] border border-[var(--color-border)] text-[15px] text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
          />
          {touched.email && validation.errors.email ? (
            <p className="text-[12px] font-medium text-rose-600">
              {validation.errors.email}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="reg-password"
            className="block text-[13px] font-semibold text-[var(--color-text-main)]"
          >
            Password <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setTouched((p) => ({ ...p, password: true }));
              }}
              onBlur={() => setTouched((p) => ({ ...p, password: true }))}
              placeholder="Minimal 8 karakter"
              className="w-full min-h-[44px] pl-3.5 pr-12 py-2.5 rounded-xl bg-[var(--color-bg-app)] border border-[var(--color-border)] text-[15px] text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
              className="absolute right-0 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[var(--color-text-muted)]"
            >
              {showPassword ? (
                <Eye className="w-4 h-4" />
              ) : (
                <EyeOff className="w-4 h-4" />
              )}
            </button>
          </div>
          {touched.password && validation.errors.password ? (
            <p className="text-[12px] font-medium text-rose-600">
              {validation.errors.password}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-[48px] px-5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] disabled:opacity-50 text-white text-[15px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 transition-transform duration-150 active:scale-[0.98]"
        >
          <span>{isSubmitting ? "Mendaftar..." : "Daftar Sekarang"}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <p className="text-center text-[13px] text-[var(--color-text-muted)]">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          className="font-bold text-[var(--color-text-main)] hover:underline"
        >
          Masuk
        </Link>
      </p>
    </div>
  );
}
