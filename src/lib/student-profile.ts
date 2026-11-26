export interface StoredStudentProfile {
  studentName: string;
  studentNpm: string;
  email?: string;
  faculty: string;
  programStudi?: string;
  phoneNumber: string;
}

export type AppPalette = "navy" | "teal";

const PROFILE_STORAGE_KEY = "campus_clinic_student_profile";
const PALETTE_STORAGE_KEY = "campus_clinic_palette";

export function loadStudentProfile(): StoredStudentProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredStudentProfile>;
    return {
      studentName: typeof parsed.studentName === "string" ? parsed.studentName : "",
      studentNpm: typeof parsed.studentNpm === "string" ? parsed.studentNpm : "",
      email: typeof parsed.email === "string" ? parsed.email : "",
      faculty: typeof parsed.faculty === "string" ? parsed.faculty : "",
      programStudi:
        typeof parsed.programStudi === "string" ? parsed.programStudi : "",
      phoneNumber: typeof parsed.phoneNumber === "string" ? parsed.phoneNumber : "",
    };
  } catch {
    return null;
  }
}

export function saveStudentProfile(profile: StoredStudentProfile): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage errors
  }
}

export function loadPalette(): AppPalette {
  if (typeof window === "undefined") return "navy";
  try {
    const val = window.localStorage.getItem(PALETTE_STORAGE_KEY);
    return val === "teal" ? "teal" : "navy";
  } catch {
    return "navy";
  }
}

export function savePalette(palette: AppPalette): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PALETTE_STORAGE_KEY, palette);
    if (palette === "teal") {
      document.documentElement.setAttribute("data-palette", "teal");
    } else {
      document.documentElement.removeAttribute("data-palette");
    }
  } catch {
    // Ignore storage errors
  }
}
