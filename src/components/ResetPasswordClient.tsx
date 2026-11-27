"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, KeyRound } from "lucide-react";
import { resetPasswordAction } from "@/app/actions";

interface ResetPasswordClientProps {
  email: string;
  token?: string;
}

export function ResetPasswordClient({ email, token }: ResetPasswordClientProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError("");
    setIsSubmitting(true);

    const res = await resetPasswordAction({
      email,
      token,
      password,
      confirmPassword,
    });

    if (!res.ok) {
      setError(res.error);
      setIsSubmitting(false);
      return;
    }

    router.push("/login");
  };

  return (
    <div className="anim-enter px-5 pt-4 pb-10 space-y-6">
      <div>
        <h1 className="text-[24px] leading-[1.2] font-bold tracking-tight text-[var(--color-text-main)]">
          Password Baru
        </h1>
        <p className="text-[14px] leading-[1.5] text-[var(--color-text-muted)] mt-1">
          Masukkan password baru yang aman untuk akun Anda
        </p>
      </div>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_4px_16px_rgba(15,23,42,0.06)] p-5 space-y-4"
      >
        <div className="w-14 h-14 rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)] mx-auto flex items-center justify-center">
          <KeyRound className="w-6 h-6" />
        </div>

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
            htmlFor="new-password"
            className="block text-[13px] font-semibold text-[var(--color-text-main)]"
          >
            Password Baru <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <input
              id="new-password"
              type={showPass ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="w-full min-h-[44px] pl-3.5 pr-12 py-2.5 rounded-xl bg-[var(--color-bg-app)] border border-[var(--color-border)] text-[15px] text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
            />
            <button
              type="button"
              onClick={() => setShowPass((p) => !p)}
              aria-label="Toggle password visibility"
              className="absolute right-0 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[var(--color-text-muted)]"
            >
              {showPass ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-[12px] text-[var(--color-text-muted)]">
            Gunakan kombinasi huruf, angka, dan simbol.
          </p>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="confirm-password"
            className="block text-[13px] font-semibold text-[var(--color-text-main)]"
          >
            Konfirmasi Password Baru <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <input
              id="confirm-password"
              type={showConfirm ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi password baru"
              className="w-full min-h-[44px] pl-3.5 pr-12 py-2.5 rounded-xl bg-[var(--color-bg-app)] border border-[var(--color-border)] text-[15px] text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((p) => !p)}
              aria-label="Toggle confirm password visibility"
              className="absolute right-0 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[var(--color-text-muted)]"
            >
              {showConfirm ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-[48px] px-5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] disabled:opacity-50 text-white text-[15px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 transition-transform duration-150 active:scale-[0.98]"
        >
          <span>{isSubmitting ? "Menyimpan..." : "Simpan Password"}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <p className="text-center text-[13px] text-[var(--color-text-muted)]">
        Batal dan{" "}
        <Link
          href="/login"
          className="font-bold text-[var(--color-primary)] hover:underline"
        >
          Masuk
        </Link>
      </p>
    </div>
  );
}
