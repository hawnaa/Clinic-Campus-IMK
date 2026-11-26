"use client";

import { useSyncExternalStore } from "react";
import { loadStudentProfile } from "@/lib/student-profile";

interface HomeGreetingProps {
  initialName?: string;
}

const subscribe = (callback: () => void) => {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
};

const getSnapshot = (): string => {
  const saved = loadStudentProfile();
  return saved?.studentName ? saved.studentName.split(" ")[0] : "";
};

const getServerSnapshot = (): string => "";

export function HomeGreeting({ initialName }: HomeGreetingProps) {
  const clientName = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const displayName = initialName || clientName;

  return (
    <div className="min-w-0">
      <p className="text-[13px] leading-[1.4] font-medium text-[var(--color-text-muted)] truncate">
        {displayName ? `Selamat Pagi, ${displayName}!` : "Selamat Pagi, Mahasiswa!"}
      </p>
      <h1 className="text-[24px] leading-[1.2] font-bold tracking-tight text-[var(--color-text-main)] mt-0.5">
        Campus Clinic
      </h1>
    </div>
  );
}
