"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BriefcaseMedical, Eye, EyeOff } from "lucide-react";
import { loginAction } from "@/app/actions";
import { saveStudentProfile } from "@/lib/student-profile";

export function LoginFormClient() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError("");
    setIsSubmitting(true);

    const res = await loginAction({ identifier, password });
    if (!res.ok) {
      setError(res.error);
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
    <main className="anim-enter flex-1 px-5 py-10 flex flex-col justify-center">
      <div className="text-center space-y-2.5 mb-7">
        <div className="w-16 h-16 rounded-2xl bg-[var(--color-primary)] text-white mx-auto flex items-center justify-center shadow-sm">
          <BriefcaseMedical className="w-8 h-8" />
        </div>
        <h1 className="text-[24px] leading-[1.2] font-bold tracking-tight text-[var(--color-text-main)]">
          Campus Clinic
        </h1>
        <p className="text-[14px] leading-[1.45] text-[var(--color-text-muted)]">
          Masuk ke akun mahasiswa Anda
        </p>
      </div>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_4px_16px_rgba(15,23,42,0.06)] p-5 space-y-4"
      >
        {error ? (
          <div
            role="alert"
            className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-[13px] text-rose-700 font-medium"
          >
            {error}
          </div>
        ) : null}

        <div className="space-y-1.5">
          <label
            htmlFor="login-identifier"
            className="block text-[13px] font-semibold text-[var(--color-text-main)]"
          >
            Student ID (NPM) atau Email <span className="text-rose-500">*</span>
          </label>
          <input
            id="login-identifier"
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Masukkan NPM atau email kampus"
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[var(--color-bg-app)] border border-[var(--color-border)] text-[15px] text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30 focus:border-[var(--color-primary)]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="login-password"
            className="block text-[13px] font-semibold text-[var(--color-text-main)]"
          >
            Password <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              className="w-full min-h-[44px] pl-3.5 pr-12 py-2.5 rounded-xl bg-[var(--color-bg-app)] border border-[var(--color-border)] text-[15px] text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30 focus:border-[var(--color-primary)]"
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
        </div>

        <div className="flex justify-end">
          <Link
            href="/forgot-password"
            className="text-[13px] font-medium text-[var(--color-primary)] hover:underline whitespace-nowrap"
          >
            Lupa Password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !identifier.trim() || !password}
          className="w-full min-h-[48px] px-5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] disabled:opacity-50 text-white text-[15px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 transition-transform duration-150 active:scale-[0.98]"
        >
          <span>{isSubmitting ? "Memproses..." : "Masuk"}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <p className="text-center text-[13px] text-[var(--color-text-muted)] mt-6">
        Belum punya akun?{" "}
        <Link
          href="/register"
          className="font-bold text-[var(--color-text-main)] hover:underline"
        >
          Daftar Sekarang
        </Link>
      </p>
    </main>
  );
}
