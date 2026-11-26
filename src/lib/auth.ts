import crypto from "crypto";
import { cookies } from "next/headers";

export interface StudentSession {
  id: string;
  fullName: string;
  studentNpm: string;
  email: string;
  faculty: string;
  programStudi: string;
  phoneNumber: string;
}

const SESSION_COOKIE_NAME = "cc_student_session";

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, "hex");
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

export async function getStudentSession(): Promise<StudentSession | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!raw) return null;
  try {
    const decoded = Buffer.from(raw, "base64url").toString("utf8");
    const parsed = JSON.parse(decoded) as Partial<StudentSession>;
    if (!parsed.studentNpm || !parsed.fullName) return null;
    return {
      id: parsed.id ?? "",
      fullName: parsed.fullName,
      studentNpm: parsed.studentNpm,
      email: parsed.email ?? "",
      faculty: parsed.faculty ?? "",
      programStudi: parsed.programStudi ?? "",
      phoneNumber: parsed.phoneNumber ?? "",
    };
  } catch {
    return null;
  }
}

export async function setStudentSessionCookie(
  session: StudentSession
): Promise<void> {
  const cookieStore = await cookies();
  const payload = Buffer.from(JSON.stringify(session), "utf8").toString(
    "base64url"
  );
  cookieStore.set(SESSION_COOKIE_NAME, payload, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearStudentSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
