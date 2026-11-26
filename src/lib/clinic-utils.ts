export const TIME_SLOTS = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
] as const;

export const SPECIALIZATIONS = [
  "All",
  "General Practice",
  "Dentist",
  "Psychologist",
  "Nutrition",
] as const;

export type SpecializationFilter = (typeof SPECIALIZATIONS)[number];

export interface FacultyOption {
  faculty: string;
  programs: readonly string[];
}

export const FACULTY_PROGRAMS: readonly FacultyOption[] = [
  {
    faculty: "Fakultas Teknologi Industri",
    programs: [
      "Teknik Informatika (S1)",
      "Teknik Elektro (S1)",
      "Teknik Industri (S1)",
      "Teknik Mesin (S1)",
      "Agroteknologi (S1)",
      "Magister Teknik Elektro (S2)",
      "Magister Teknik Mesin (S1)",
    ],
  },
  {
    faculty: "Fakultas Sastra",
    programs: [
      "Sastra Inggris (S1)",
      "Sastra Tiongkok (S1)",
      "Pariwisata (S1)",
      "Magister Sastra Inggris (S2)",
    ],
  },
  {
    faculty: "Fakultas Psikologi",
    programs: [
      "Psikologi (S1)",
      "Magister Psikologi (S2)",
      "Psikologi Profesi (S2)",
      "Doktoral Ilmu Psikologi (S3)",
    ],
  },
  {
    faculty: "Fakultas Ilmu Komputer dan Teknologi Informasi",
    programs: [
      "Manajemen Informatika (D3)",
      "Teknik Komputer (D3)",
      "Sistem Informasi (S1)",
      "Sistem Komputer (S1)",
      "Magister Manajemen Sistem Informasi (S2)",
      "Doktoral Teknologi Informasi (S3)",
    ],
  },
  {
    faculty: "Fakultas Ekonomi",
    programs: [
      "Akuntansi (D3)",
      "Manajemen Pemasaran (D3)",
      "Manajemen Keuangan (D3)",
      "Akuntansi (S1)",
      "Manajemen (S1)",
      "Ekonomi Syariah (S1)",
      "Magister Manajemen (S2)",
      "Doktoral Ilmu Ekonomi (S3)",
    ],
  },
  {
    faculty: "Fakultas Teknik Sipil dan Perencanaan",
    programs: [
      "Teknik Sipil (S1)",
      "Teknik Arsitektur (S1)",
      "Desain Interior (S1)",
      "Magister Teknik Sipil (S2)",
      "Magister Arsitektur (S2)",
    ],
  },
  {
    faculty: "Fakultas Ilmu Komunikasi",
    programs: [
      "Ilmu Komunikasi (S1)",
      "Magister Ilmu Komunikasi (S2)",
    ],
  },
  {
    faculty: "Fakultas Kedokteran",
    programs: [
      "Kedokteran (S1)",
      "Pendidikan Profesi Dokter (Profesi)",
    ],
  },
  {
    faculty: "Fakultas Ilmu Kesehatan",
    programs: [
      "Kebidanan (D3)",
      "Kebidanan (S1)",
      "Farmasi (S1)",
      "Pendidikan Profesi Bidan",
    ],
  },
] as const;

export const FACULTIES = FACULTY_PROGRAMS.map((f) => f.faculty);

export function getProgramsForFaculty(facultyName: string): readonly string[] {
  const match = FACULTY_PROGRAMS.find((f) => f.faculty === facultyName);
  return match ? match.programs : FACULTY_PROGRAMS[0].programs;
}

export const VISIT_PURPOSES = [
  "General Check-up",
  "Konsultasi Keluhan",
  "Pemeriksaan Gigi",
  "Konseling Psikologi",
  "Konsultasi Gizi",
  "Surat Keterangan Sehat",
] as const;

export interface DayOption {
  iso: string;
  dayShort: string;
  dayNum: string;
  monthShort: string;
  fullLabel: string;
}

const JAKARTA_TZ = "Asia/Jakarta";

export function getJakartaTodayISO(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: JAKARTA_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === "year")?.value ?? "2026";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

export function addDaysToISO(baseIso: string, offsetDays: number): string {
  const [y, m, d] = baseIso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + offsetDays));
  return dt.toISOString().slice(0, 10);
}

export function getNext7Days(startIso = getJakartaTodayISO()): DayOption[] {
  const days: DayOption[] = [];
  for (let i = 0; i < 7; i += 1) {
    const iso = addDaysToISO(startIso, i);
    const [y, m, d] = iso.split("-").map(Number);
    const utcDate = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
    const dayShort = new Intl.DateTimeFormat("id-ID", {
      timeZone: "UTC",
      weekday: "short",
    }).format(utcDate);
    const dayNum = String(d).padStart(2, "0");
    const monthShort = new Intl.DateTimeFormat("id-ID", {
      timeZone: "UTC",
      month: "short",
    }).format(utcDate);
    const fullLabel = new Intl.DateTimeFormat("id-ID", {
      timeZone: "UTC",
      weekday: "long",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(utcDate);

    days.push({ iso, dayShort, dayNum, monthShort, fullLabel });
  }
  return days;
}

export function formatDisplayDate(iso: string): string {
  const parts = iso.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return iso;
  const [y, m, d] = parts;
  const utcDate = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(utcDate);
}

export function formatShortDate(iso: string): string {
  const parts = iso.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return iso;
  const [y, m, d] = parts;
  const utcDate = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(utcDate);
}

export function formatTimeRange(startSlot: string): string {
  const [hStr, mStr] = startSlot.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return startSlot;
  const totalMins = h * 60 + m + 30;
  const endH = String(Math.floor(totalMins / 60)).padStart(2, "0");
  const endM = String(totalMins % 60).padStart(2, "0");
  return `${startSlot} - ${endH}:${endM}`;
}

export function getDoctorInitials(name: string): string {
  const cleaned = name
    .replace(/^(Drg?\.|Prof\.)\s+/i, "")
    .replace(/,\s*M\.[A-Za-z.]+/g, "")
    .replace(/,\s*S\.[A-Za-z.]+/g, "")
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 0) return "DR";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function isClinicOpenNow(): boolean {
  const nowParts = new Intl.DateTimeFormat("en-US", {
    timeZone: JAKARTA_TZ,
    weekday: "short",
    hour: "2-digit",
    hour12: false,
  }).formatToParts(new Date());

  const weekday = nowParts.find((p) => p.type === "weekday")?.value ?? "Mon";
  const hour = Number(nowParts.find((p) => p.type === "hour")?.value ?? "9");
  if (weekday === "Sun") return false;
  return hour >= 8 && hour < 15;
}

export function getReminderTag(
  appointmentDate: string,
  todayIso: string
): "Hari Ini" | "Besok" | null {
  if (appointmentDate === todayIso) return "Hari Ini";
  if (appointmentDate === addDaysToISO(todayIso, 1)) return "Besok";
  return null;
}
