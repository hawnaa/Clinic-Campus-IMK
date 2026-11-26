"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Home, User } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/profile", label: "Profile", icon: User },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 z-40 w-full min-[431px]:max-w-[412px] bg-white/80 backdrop-blur-xl backdrop-saturate-150 border-t border-black/[0.06] px-3 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-3 gap-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === "/" ? pathname === "/" : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              className={`min-h-[56px] min-w-[44px] flex flex-col items-center justify-center gap-1 rounded-xl transition-transform duration-150 active:scale-[0.98] ${
                isActive
                  ? "text-[var(--color-primary)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]"
              }`}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon
                className="w-5 h-5 shrink-0"
                strokeWidth={isActive ? 2.4 : 1.9}
              />
              <span className="text-[11px] leading-none font-semibold tracking-wide whitespace-nowrap">
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
