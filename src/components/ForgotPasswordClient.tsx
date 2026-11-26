"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock } from "lucide-react";
import { forgotPasswordAction } from "@/app/actions";

export function ForgotPasswordClient() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError("");
    setIsSubmitting(true);

    const res = await forgotPasswordAction({ email });
    if (!res.ok) {
      setError(res.error);
      setIsSubmitting(false);
      return;
    }

    router.push(`/reset-password?email=${encodeURIComponent(res.email)}`);
  };

  return (
    <div className="anim-enter px-5 pt-4 pb-10 space-y-6">
      <div>
        <h1 className="text-[24px] leading-[1.2] font-bold tracking-tight text-[var(--color-text-main)]">
          Lupa Password
        </h1>
        <p className="text-[14px] leading-[1.5] text-[var(--color-text-muted)] mt-1">
          Masukkan email mahasiswa terdaftar untuk reset password
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_4px_16px_rgba(15,23,42,0.06)] p-5 space-y-4"
      >
        <div className="w-14 h-14 rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)] mx-auto flex items-center justify-center">
          <Lock className="w-6 h-6" />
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
            htmlFor="forgot-email"
            className="block text-[13px] font-semibold text-[var(--color-text-main)]"
          >
            Email Mahasiswa <span className="text-rose-500">*</span>
          </label>
          <input
            id="forgot-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@student.gunadarma.ac.id"
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[var(--color-bg-app)] border border-[var(--color-border)] text-[15px] text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
          />
          <p className="text-[12px] leading-[1.4] text-[var(--color-text-muted)]">
            Tautan reset password akan dikirim ke email kampus Anda
          </p>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !email.trim()}
          className="w-full min-h-[48px] px-5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] disabled:opacity-50 text-white text-[15px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 transition-transform duration-150 active:scale-[0.98]"
        >
          <span>{isSubmitting ? "Memeriksa..." : "Kirim Link Reset"}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <p className="text-center text-[13px] text-[var(--color-text-muted)]">
        Ingat password Anda?{" "}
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
