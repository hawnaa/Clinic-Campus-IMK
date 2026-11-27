"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronRight, Search, Star, X } from "lucide-react";
import type { Tables } from "@/types/database.types";
import {
  getDoctorInitials,
  SPECIALIZATIONS,
  type SpecializationFilter,
} from "@/lib/clinic-utils";

interface DoctorListClientProps {
  doctors: Tables<"doctors">[];
  initialFocusSearch?: boolean;
}

const SHORT_CATEGORY_LABEL: Record<SpecializationFilter, string> = {
  All: "All",
  "General Practice": "General",
  Dentist: "Dentist",
  Psychologist: "Psychologist",
  Nutrition: "Nutrition",
};

export function DoctorListClient({
  doctors,
  initialFocusSearch = false,
}: DoctorListClientProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<SpecializationFilter>("All");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialFocusSearch) {
      searchInputRef.current?.focus();
    }
  }, [initialFocusSearch]);

  const filteredDoctors = useMemo(() => {
    const q = query.trim().toLowerCase();
    return doctors.filter((doc) => {
      const matchesCategory =
        selectedCategory === "All" || doc.specialization === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        doc.name.toLowerCase().includes(q) ||
        doc.specialization.toLowerCase().includes(q) ||
        doc.clinic_location.toLowerCase().includes(q)
      );
    });
  }, [doctors, query, selectedCategory]);

  const resetFilters = () => {
    setQuery("");
    setSelectedCategory("All");
  };

  return (
    <div className="anim-enter px-4 pt-3 pb-24 space-y-4">
      <div className="relative">
        <Search className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          ref={searchInputRef}
          type="text"
          inputMode="search"
          enterKeyHint="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari dokter atau spesialisasi..."
          aria-label="Cari dokter atau spesialisasi"
          className="w-full min-h-[44px] pl-10 pr-11 py-2.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[15px] text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30 focus:border-[var(--color-primary)]"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Hapus pencarian"
            className="absolute right-0 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[var(--color-text-muted)]"
          >
            <X className="w-4 h-4" />
          </button>
        ) : null}
      </div>

      <div
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        role="tablist"
        aria-label="Filter spesialisasi"
      >
        {SPECIALIZATIONS.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[44px] px-4 rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5 transition-transform duration-150 active:scale-[0.98] ${
                isSelected
                  ? "bg-[var(--color-primary)] text-white shadow-xs"
                  : "bg-[var(--color-surface)] text-[var(--color-text-main)] border border-[var(--color-border)]"
              }`}
            >
              {SHORT_CATEGORY_LABEL[cat]}
            </button>
          );
        })}
      </div>

      {filteredDoctors.length === 0 ? (
        <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_1px_4px_rgba(15,23,42,0.04)] p-6 text-center space-y-3">
          <p className="text-[15px] font-semibold text-[var(--color-text-main)]">
            Dokter tidak ditemukan
          </p>
          <p className="text-[13px] text-[var(--color-text-muted)]">
            Coba kata kunci lain atau atur ulang filter spesialisasi.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="min-h-[44px] px-5 rounded-full bg-[var(--color-primary)] text-white text-[14px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredDoctors.map((doctor) => (
            <Link
              key={doctor.id}
              href={`/doctors/${doctor.id}`}
              className="flex items-center gap-3.5 bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_1px_4px_rgba(15,23,42,0.04)] p-4 transition-transform duration-150 active:scale-[0.99] hover:border-[var(--color-primary)]/40"
            >
              <div className="w-13 h-13 rounded-full bg-slate-200/80 text-[var(--color-text-main)] font-bold text-[15px] flex items-center justify-center shrink-0">
                {getDoctorInitials(doctor.name)}
              </div>

              <div className="flex-1 min-w-0">
                <h2 className="text-[15px] leading-[1.35] font-bold text-[var(--color-text-main)] truncate">
                  {doctor.name}
                </h2>
                <p className="text-[13px] leading-[1.35] font-medium text-[var(--color-primary)] truncate">
                  {doctor.specialization}
                </p>
                <div className="mt-1 flex items-center gap-1.5 text-[12px] font-medium text-[var(--color-text-muted)] tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
                  <span className="font-semibold text-[var(--color-text-main)]">
                    {Number(doctor.rating).toFixed(1)}
                  </span>
                  <span>•</span>
                  <span>{doctor.experience_years} thn</span>
                </div>
                <div className="mt-2">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-700 text-white text-[11px] leading-none font-semibold tracking-wide">
                    Gratis • Mahasiswa
                  </span>
                </div>
              </div>

              <ChevronRight className="w-5 h-5 text-[var(--color-text-muted)] shrink-0" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
