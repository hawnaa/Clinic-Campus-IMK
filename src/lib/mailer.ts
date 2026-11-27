import crypto from "crypto";
import nodemailer from "nodemailer";

function getSmtpConfig(): { user: string; pass: string } | null {
  const user = process.env.SMTP_USER?.trim() ?? "";
  const pass = process.env.SMTP_PASS?.trim() ?? "";
  if (!user || !pass) return null;
  return { user, pass };
}

export function isSmtpConfigured(): boolean {
  return getSmtpConfig() !== null;
}

function getSigningSecret(): string {
  return (
    process.env.SMTP_PASS?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    "campus-clinic-reset-fallback"
  );
}

export function createResetToken(email: string, ttlMinutes = 30): string {
  const normalized = email.trim().toLowerCase();
  const exp = Date.now() + ttlMinutes * 60 * 1000;
  const payload = `${normalized}|${exp}`;
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");
  return Buffer.from(`${payload}|${sig}`, "utf8").toString("base64url");
}

export function verifyResetToken(email: string, token: string): boolean {
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const parts = decoded.split("|");
    if (parts.length !== 3) return false;
    const [tokenEmail, expStr, providedSig] = parts;
    const exp = Number(expStr);
    if (!tokenEmail || Number.isNaN(exp) || Date.now() > exp) return false;
    if (tokenEmail !== email.trim().toLowerCase()) return false;

    const expectedSig = crypto
      .createHmac("sha256", getSigningSecret())
      .update(`${tokenEmail}|${expStr}`)
      .digest("hex");

    const a = Buffer.from(providedSig, "hex");
    const b = Buffer.from(expectedSig, "hex");
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

function createTransporter() {
  const cfg = getSmtpConfig();
  if (!cfg) {
    throw new Error("SMTP credentials are not configured.");
  }
  return {
    fromAddress: cfg.user,
    transporter: nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: cfg.user,
        pass: cfg.pass,
      },
    }),
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendPasswordResetEmail(params: {
  to: string;
  fullName: string;
  resetUrl: string;
}): Promise<void> {
  const { transporter, fromAddress } = createTransporter();
  const safeName = escapeHtml(params.fullName);
  const safeUrl = escapeHtml(params.resetUrl);

  await transporter.sendMail({
    from: `"Campus Clinic" <${fromAddress}>`,
    to: params.to,
    subject: "Reset Password Akun Campus Clinic",
    text: `Halo ${params.fullName},\n\nKami menerima permintaan untuk mengatur ulang password akun Campus Clinic Anda.\nBuka tautan berikut (berlaku 30 menit):\n${params.resetUrl}\n\nJika Anda tidak meminta reset password, abaikan email ini.`,
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #f8fafc; border-radius: 16px; color: #1e293b;">
        <h2 style="margin: 0 0 8px; color: #3b468e;">Campus Clinic</h2>
        <p style="margin: 0 0 16px; font-size: 14px; color: #475569;">Halo <strong>${safeName}</strong>,</p>
        <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6;">
          Klik tombol di bawah ini untuk membuat password baru bagi akun mahasiswa Anda. Tautan berlaku selama 30 menit.
        </p>
        <a href="${safeUrl}" style="display: inline-block; padding: 12px 24px; background: #3b468e; color: #ffffff; text-decoration: none; font-weight: 600; border-radius: 999px; font-size: 14px;">
          Buat Password Baru
        </a>
        <p style="margin: 20px 0 0; font-size: 12px; color: #64748b; line-height: 1.5;">
          Jika tombol tidak bisa diklik, salin URL ini ke browser:<br/>
          <span style="word-break: break-all;">${safeUrl}</span>
        </p>
      </div>
    `,
  });
}

export async function sendBookingConfirmationEmail(params: {
  to: string;
  studentName: string;
  bookingCode: string;
  doctorName: string;
  specialization: string;
  dateLabel: string;
  timeSlot: string;
  clinicLocation: string;
}): Promise<void> {
  const { transporter, fromAddress } = createTransporter();

  await transporter.sendMail({
    from: `"Campus Clinic" <${fromAddress}>`,
    to: params.to,
    subject: `Konfirmasi Janji Temu Campus Clinic (${params.bookingCode})`,
    text: `Halo ${params.studentName},\n\nJanji konsultasi Anda berhasil dijadwalkan.\nKode Booking: ${params.bookingCode}\nDokter: ${params.doctorName} (${params.specialization})\nJadwal: ${params.dateLabel} • ${params.timeSlot}\nLokasi: ${params.clinicLocation}\n\nHarap hadir 10 menit sebelum jadwal konsultasi.`,
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #f8fafc; border-radius: 16px; color: #1e293b;">
        <h2 style="margin: 0 0 8px; color: #3b468e;">Appointment Confirmed!</h2>
        <p style="margin: 0 0 16px; font-size: 14px; color: #475569;">Halo <strong>${escapeHtml(params.studentName)}</strong>, janji konsultasi Anda berhasil dijadwalkan.</p>
        <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; font-size: 14px; line-height: 1.7;">
          <div><strong>Kode Booking:</strong> ${escapeHtml(params.bookingCode)}</div>
          <div><strong>Dokter:</strong> ${escapeHtml(params.doctorName)} (${escapeHtml(params.specialization)})</div>
          <div><strong>Jadwal:</strong> ${escapeHtml(params.dateLabel)} • ${escapeHtml(params.timeSlot)}</div>
          <div><strong>Lokasi:</strong> ${escapeHtml(params.clinicLocation)}</div>
        </div>
        <p style="margin: 16px 0 0; font-size: 12px; color: #64748b;">
          Pengingat: Harap hadir 10 menit sebelum jadwal dengan menunjukkan kode ${escapeHtml(params.bookingCode)}.
        </p>
      </div>
    `,
  });
}
