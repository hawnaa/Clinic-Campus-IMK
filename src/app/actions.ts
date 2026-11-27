"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  clearStudentSessionCookie,
  getStudentSession,
  hashPassword,
  setStudentSessionCookie,
  type StudentSession,
  verifyPassword,
} from "@/lib/auth";
import { formatShortDate } from "@/lib/clinic-utils";
import {
  createResetToken,
  isSmtpConfigured,
  sendBookingConfirmationEmail,
  sendPasswordResetEmail,
  verifyResetToken,
} from "@/lib/mailer";
import {
  clinicMessageSchema,
  editProfileSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  studentInfoSchema,
} from "@/lib/schemas";
import type { Tables } from "@/types/database.types";

export type AuthActionResult =
  | { ok: true; student: StudentSession }
  | { ok: false; error: string };

export async function loginAction(input: {
  identifier: string;
  password: string;
}): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data login tidak valid.",
    };
  }

  const supabase = await createClient();
  const ident = parsed.data.identifier.trim().toLowerCase();

  const { data: account, error } = await supabase
    .from("student_accounts")
    .select("*")
    .or(`student_npm.eq.${ident},email.ilike.${ident}`)
    .maybeSingle();

  if (error) {
    return { ok: false, error: "Gagal memverifikasi akun. Coba lagi." };
  }

  if (!account || !verifyPassword(parsed.data.password, account.password_hash)) {
    return {
      ok: false,
      error: "Student ID (NPM) / Email atau password tidak sesuai.",
    };
  }

  const session: StudentSession = {
    id: account.id,
    fullName: account.full_name,
    studentNpm: account.student_npm,
    email: account.email,
    faculty: account.faculty,
    programStudi: account.program_studi,
    phoneNumber: account.phone_number,
  };

  await setStudentSessionCookie(session);
  revalidatePath("/");
  return { ok: true, student: session };
}

export async function registerAction(input: {
  fullName: string;
  studentNpm: string;
  email: string;
  password: string;
}): Promise<AuthActionResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data pendaftaran tidak valid.",
    };
  }

  const supabase = await createClient();
  const normalizedEmail = parsed.data.email.trim().toLowerCase();
  const normalizedNpm = parsed.data.studentNpm.trim();

  const { data: existing } = await supabase
    .from("student_accounts")
    .select("id")
    .or(`student_npm.eq.${normalizedNpm},email.ilike.${normalizedEmail}`)
    .maybeSingle();

  if (existing) {
    return {
      ok: false,
      error: "NPM atau Email mahasiswa sudah terdaftar. Silakan masuk.",
    };
  }

  const passwordHash = hashPassword(parsed.data.password);

  const { data: created, error } = await supabase
    .from("student_accounts")
    .insert({
      full_name: parsed.data.fullName.trim(),
      student_npm: normalizedNpm,
      email: normalizedEmail,
      password_hash: passwordHash,
    })
    .select("*")
    .single();

  if (error || !created) {
    return {
      ok: false,
      error: error?.message ?? "Gagal membuat akun mahasiswa.",
    };
  }

  const session: StudentSession = {
    id: created.id,
    fullName: created.full_name,
    studentNpm: created.student_npm,
    email: created.email,
    faculty: created.faculty,
    programStudi: created.program_studi,
    phoneNumber: created.phone_number,
  };

  await setStudentSessionCookie(session);
  revalidatePath("/");
  return { ok: true, student: session };
}

export async function forgotPasswordAction(input: {
  email: string;
}): Promise<
  | { ok: true; email: string; mode: "smtp" | "demo" }
  | { ok: false; error: string }
> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Masukkan email mahasiswa yang valid",
    };
  }

  const supabase = await createClient();
  const normalizedEmail = parsed.data.email.trim().toLowerCase();

  const { data: account } = await supabase
    .from("student_accounts")
    .select("id, email, full_name")
    .ilike("email", normalizedEmail)
    .maybeSingle();

  if (!account) {
    return {
      ok: false,
      error: "Email mahasiswa belum terdaftar di Campus Clinic.",
    };
  }

  if (isSmtpConfigured()) {
    try {
      const reqHeaders = await headers();
      const proto = reqHeaders.get("x-forwarded-proto") ?? "https";
      const host =
        reqHeaders.get("x-forwarded-host") ??
        reqHeaders.get("host") ??
        "clinic-campus-imk.vercel.app";
      const token = createResetToken(account.email);
      const resetUrl = `${proto}://${host}/reset-password?email=${encodeURIComponent(
        account.email
      )}&token=${encodeURIComponent(token)}`;

      await sendPasswordResetEmail({
        to: account.email,
        fullName: account.full_name,
        resetUrl,
      });

      return { ok: true, email: account.email, mode: "smtp" };
    } catch {
      return {
        ok: false,
        error:
          "Gagal mengirim email reset password. Periksa konfigurasi SMTP_USER dan SMTP_PASS.",
      };
    }
  }

  return { ok: true, email: account.email, mode: "demo" };
}

export async function resetPasswordAction(input: {
  email: string;
  token?: string;
  password: string;
  confirmPassword: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = resetPasswordSchema.safeParse({
    password: input.password,
    confirmPassword: input.confirmPassword,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Password baru tidak valid.",
    };
  }

  const normalizedEmail = input.email.trim().toLowerCase();
  if (!normalizedEmail) {
    return { ok: false, error: "Sesi reset password tidak valid." };
  }

  if (isSmtpConfigured()) {
    if (!input.token || !verifyResetToken(normalizedEmail, input.token)) {
      return {
        ok: false,
        error:
          "Tautan reset password tidak valid atau sudah kedaluwarsa. Minta tautan baru.",
      };
    }
  }

  const supabase = await createClient();
  const newHash = hashPassword(parsed.data.password);

  const { data, error } = await supabase
    .from("student_accounts")
    .update({ password_hash: newHash })
    .ilike("email", normalizedEmail)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return {
      ok: false,
      error: error?.message ?? "Gagal menyimpan password baru.",
    };
  }

  return { ok: true };
}

export async function logoutAction(): Promise<void> {
  await clearStudentSessionCookie();
  redirect("/login");
}

export async function updateStudentProfileAction(input: {
  fullName: string;
  email: string;
  faculty: string;
  programStudi: string;
  phoneNumber: string;
}): Promise<AuthActionResult> {
  const session = await getStudentSession();
  if (!session) {
    return { ok: false, error: "Sesi login telah berakhir. Silakan masuk ulang." };
  }

  const parsed = editProfileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data profil tidak valid.",
    };
  }

  const supabase = await createClient();
  const normalizedEmail = parsed.data.email.trim().toLowerCase();

  const { data: updated, error } = await supabase
    .from("student_accounts")
    .update({
      full_name: parsed.data.fullName.trim(),
      email: normalizedEmail,
      faculty: parsed.data.faculty.trim(),
      program_studi: parsed.data.programStudi.trim(),
      phone_number: parsed.data.phoneNumber.trim(),
    })
    .eq("student_npm", session.studentNpm)
    .select("*")
    .maybeSingle();

  if (error || !updated) {
    return {
      ok: false,
      error: error?.message ?? "Gagal memperbarui profil mahasiswa.",
    };
  }

  const nextSession: StudentSession = {
    id: updated.id,
    fullName: updated.full_name,
    studentNpm: updated.student_npm,
    email: updated.email,
    faculty: updated.faculty,
    programStudi: updated.program_studi,
    phoneNumber: updated.phone_number,
  };

  await setStudentSessionCookie(nextSession);
  revalidatePath("/");
  revalidatePath("/profile");
  revalidatePath("/appointments");

  return { ok: true, student: nextSession };
}

export interface BookingActionInput {
  doctorId: number;
  appointmentDate: string;
  timeSlot: string;
  studentName: string;
  studentNpm: string;
  faculty: string;
  programStudi: string;
  studentEmail: string;
  phoneNumber: string;
  visitPurpose: string;
  reasonForVisit: string;
}

export type BookingActionResult =
  | { ok: true; appointment: Tables<"appointments"> }
  | { ok: false; error: string };

export async function createAppointmentAction(
  input: BookingActionInput
): Promise<BookingActionResult> {
  const parsed = studentInfoSchema.safeParse({
    studentName: input.studentName,
    studentNpm: input.studentNpm,
    faculty: input.faculty,
    programStudi: input.programStudi,
    studentEmail: input.studentEmail,
    phoneNumber: input.phoneNumber,
    visitPurpose: input.visitPurpose,
    reasonForVisit: input.reasonForVisit,
  });

  if (!parsed.success) {
    const firstError =
      parsed.error.issues[0]?.message ?? "Data mahasiswa belum lengkap.";
    return { ok: false, error: firstError };
  }

  if (!Number.isInteger(input.doctorId) || input.doctorId <= 0) {
    return { ok: false, error: "Dokter tidak valid." };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.appointmentDate) || !input.timeSlot.trim()) {
    return { ok: false, error: "Silakan pilih tanggal dan slot waktu." };
  }

  const supabase = await createClient();
  const notesText =
    parsed.data.reasonForVisit.trim() || parsed.data.visitPurpose.trim();
  const combinedFaculty = `${parsed.data.faculty} — ${parsed.data.programStudi}`.slice(
    0,
    100
  );

  const { data, error } = await supabase.rpc("create_campus_appointment", {
    p_doctor_id: input.doctorId,
    p_appointment_date: input.appointmentDate,
    p_time_slot: input.timeSlot.trim(),
    p_student_name: parsed.data.studentName,
    p_student_npm: parsed.data.studentNpm,
    p_faculty: combinedFaculty,
    p_phone_number: parsed.data.phoneNumber,
    p_reason_for_visit: notesText,
  });

  if (error || !data) {
    return {
      ok: false,
      error: error?.message ?? "Gagal mengonfirmasi janji temu. Coba lagi.",
    };
  }

  await supabase
    .from("appointments")
    .update({
      student_email: parsed.data.studentEmail,
      visit_purpose: parsed.data.visitPurpose,
    })
    .eq("id", data.id);

  if (isSmtpConfigured() && parsed.data.studentEmail) {
    try {
      const { data: doc } = await supabase
        .from("doctors")
        .select("name, specialization, clinic_location")
        .eq("id", input.doctorId)
        .maybeSingle();

      await sendBookingConfirmationEmail({
        to: parsed.data.studentEmail,
        studentName: parsed.data.studentName,
        bookingCode: data.booking_code,
        doctorName: doc?.name ?? "Dokter Klinik",
        specialization: doc?.specialization ?? "General Practice",
        dateLabel: formatShortDate(input.appointmentDate),
        timeSlot: input.timeSlot.trim(),
        clinicLocation: doc?.clinic_location ?? "Campus Clinic",
      });
    } catch {
      // Do not fail confirmed booking if optional notification email errors
    }
  }

  revalidatePath("/");
  revalidatePath("/appointments");
  revalidatePath(`/doctors/${input.doctorId}`);
  revalidatePath(`/book/${input.doctorId}/schedule`);

  return {
    ok: true,
    appointment: {
      ...data,
      student_email: parsed.data.studentEmail,
      visit_purpose: parsed.data.visitPurpose,
    },
  };
}

export async function cancelAppointmentAction(
  appointmentId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!appointmentId) {
    return { ok: false, error: "ID janji temu diperlukan." };
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("appointments")
    .update({ status: "cancelled" })
    .eq("id", appointmentId)
    .eq("status", "confirmed")
    .select("id, doctor_id")
    .maybeSingle();

  if (error) {
    return { ok: false, error: error.message };
  }

  if (!data) {
    return { ok: false, error: "Janji temu sudah dibatalkan atau tidak ditemukan." };
  }

  revalidatePath("/");
  revalidatePath("/appointments");
  revalidatePath(`/doctors/${data.doctor_id}`);
  revalidatePath(`/book/${data.doctor_id}/schedule`);

  return { ok: true };
}

export async function rescheduleAppointmentAction(
  appointmentId: string,
  newDate: string,
  newSlot: string
): Promise<BookingActionResult> {
  if (!appointmentId || !/^\d{4}-\d{2}-\d{2}$/.test(newDate) || !newSlot.trim()) {
    return { ok: false, error: "Pilih tanggal dan slot waktu baru yang valid." };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc("reschedule_campus_appointment", {
    p_appointment_id: appointmentId,
    p_new_date: newDate,
    p_new_slot: newSlot.trim(),
  });

  if (error || !data) {
    return {
      ok: false,
      error: error?.message ?? "Gagal menjadwalkan ulang janji temu.",
    };
  }

  revalidatePath("/");
  revalidatePath("/appointments");
  revalidatePath(`/doctors/${data.doctor_id}`);
  revalidatePath(`/book/${data.doctor_id}/schedule`);

  return { ok: true, appointment: data };
}

export async function sendClinicMessageAction(input: {
  message: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = clinicMessageSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Pesan terlalu pendek.",
    };
  }

  const session = await getStudentSession();
  const supabase = await createClient();

  const { error } = await supabase.from("clinic_messages").insert({
    student_npm: session?.studentNpm ?? "",
    student_name: session?.fullName ?? "Mahasiswa Aktif",
    message: parsed.data.message.trim(),
  });

  if (error) {
    return { ok: false, error: "Gagal mengirim pesan ke klinik." };
  }

  return { ok: true };
}
