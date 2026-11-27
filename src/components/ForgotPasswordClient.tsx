"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Lock, Mail } from "lucide-react";
import { forgotPasswordAction } from "@/app/actions";
import { forgotPasswordSchema } from "@/lib/schemas";

export function ForgotPasswordClient() {
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState("");
  const [sentState, setSentState] = useState<{
    email: string;
    mode: "smtp" | "demo";
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailError = useMemo(() => {
    const parsed = forgotPasswordSchema.safeParse({ email });
    if (parsed.success) return "";
    return (
      parsed.error.issues[0]?.message ?? "Masukkan email mahasiswa yang valid"
    );
  }, [email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setServerError("");

    if (emailError || isSubmitting) return;

    setIsSubmitting(true);
    const res = await forgotPasswordAction({ email });
    setIsSubmitting(false);

    if (!res.ok) {
      setServerError(res.error);
      return;
    }

    setSentState({ email: res.email, mode: res.mode });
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
        noValidate
        onSubmit={handleSubmit}
        className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_4px_16px_rgba(15,23,42,0.06)] p-5 space-y-4"
      >
        <div className="w-14 h-14 rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)] mx-auto flex items-center justify-center">
          <Lock className="w-6 h-6" />
        </div>

        {serverError ? (
          <div
            role="alert"
            className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-[13px] text-rose-700 font-medium"
          >
            {serverError}
          </div>
        ) : null}

        {sentState ? (
          <div
            role="status"
            className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-3"
          >
            <div className="flex items-start gap-2.5 text-emerald-900">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="space-y-1 text-[13px] leading-[1.5]">
                <p className="font-bold">
                  Tautan reset password telah dikirim ke email kampus Anda.
                </p>
                <p className="text-emerald-800 break-all">
                  Periksa kotak masuk (atau folder Junk/Spam) pada{" "}
                  <span className="font-semibold">{sentState.email}</span> lalu
                  klik tautan untuk membuat password baru.
                </p>
              </div>
            </div>

            {sentState.mode === "demo" ? (
              <div className="pt-1 border-t border-emerald-200/80 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-800 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  Pratinjau Tautan Email (SMTP Belum Diisi)
                </p>
                <Link
                  href={`/reset-password?email=${encodeURIComponent(sentState.email)}`}
                  className="w-full min-h-[44px] px-4 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[13px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5 transition-transform duration-150 active:scale-[0.98]"
                >
                  <span>Buka Tautan Reset Password</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : null}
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
            onChange={(e) => {
              setEmail(e.target.value);
              setTouched(true);
              if (sentState) setSentState(null);
            }}
            onBlur={() => setTouched(true)}
            placeholder="nama@student.gunadarma.ac.id"
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[var(--color-bg-app)] border border-[var(--color-border)] text-[15px] text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
          />
          {touched && emailError ? (
            <p className="text-[12px] font-medium text-rose-600">
              {emailError}
            </p>
          ) : (
            <p className="text-[12px] leading-[1.4] text-[var(--color-text-muted)]">
              Tautan reset password akan dikirim ke email kampus Anda
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-[48px] px-5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] disabled:opacity-50 text-white text-[15px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 transition-transform duration-150 active:scale-[0.98]"
        >
          <span>{isSubmitting ? "Mengirim..." : "Kirim Link Reset"}</span>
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
