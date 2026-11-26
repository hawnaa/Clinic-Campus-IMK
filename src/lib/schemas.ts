import { z } from "zod";

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(3, "Masukkan Student ID (NPM) atau Email kampus"),
  password: z.string().min(6, "Masukkan password minimal 6 karakter"),
});

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter")
    .max(100, "Nama lengkap terlalu panjang"),
  studentNpm: z
    .string()
    .trim()
    .regex(/^\d{8,15}$/, "Gunakan 8–15 digit NPM aktif"),
  email: z
    .string()
    .trim()
    .email("Masukkan format email mahasiswa yang valid"),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter"),
});

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Masukkan email mahasiswa yang valid"),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password baru minimal 8 karakter"),
    confirmPassword: z.string().min(8, "Konfirmasi password minimal 8 karakter"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi password tidak cocok",
    path: ["confirmPassword"],
  });

export const studentInfoSchema = z.object({
  studentName: z
    .string()
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter")
    .max(100, "Nama lengkap maksimal 100 karakter"),
  studentNpm: z
    .string()
    .trim()
    .regex(/^\d{8,15}$/, "Gunakan 8–15 digit NPM aktif"),
  faculty: z
    .string()
    .trim()
    .min(2, "Pilih fakultas")
    .max(100),
  programStudi: z
    .string()
    .trim()
    .min(2, "Pilih program studi")
    .max(100),
  studentEmail: z
    .string()
    .trim()
    .email("Masukkan email mahasiswa yang valid"),
  phoneNumber: z
    .string()
    .trim()
    .regex(/^\d{10,15}$/, "Nomor WhatsApp / HP harus 10–15 digit"),
  visitPurpose: z
    .string()
    .trim()
    .min(2, "Pilih keperluan kunjungan"),
  reasonForVisit: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default(""),
});

export type StudentInfoValues = z.infer<typeof studentInfoSchema>;

export const clinicMessageSchema = z.object({
  message: z
    .string()
    .trim()
    .min(5, "Tulis pertanyaan atau saran minimal 5 karakter")
    .max(500, "Pesan maksimal 500 karakter"),
});

export const editProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter")
    .max(100, "Nama lengkap maksimal 100 karakter"),
  email: z
    .string()
    .trim()
    .email("Masukkan email mahasiswa yang valid"),
  faculty: z.string().trim().min(2, "Pilih fakultas").max(100),
  programStudi: z.string().trim().min(2, "Pilih program studi").max(100),
  phoneNumber: z
    .string()
    .trim()
    .regex(/^\d{10,15}$/, "Nomor WhatsApp / HP harus 10–15 digit"),
});
