"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Dumbbell, Library, ChartLine } from "lucide-react";
import { useStore } from "@/lib/store";

const ITEMS = [
  { href: "/", label: "Home", icon: House, match: (p: string) => p === "/" || p.startsWith("/profiel") },
  {
    href: "/schemas",
    label: "Trainingen",
    icon: Dumbbell,
    match: (p: string) => p.startsWith("/schemas") || p.startsWith("/training") || p.startsWith("/planning"),
  },
  { href: "/bibliotheek", label: "Oefeningen", icon: Library, match: (p: string) => p.startsWith("/bibliotheek") },
  { href: "/voortgang", label: "Progressie", icon: ChartLine, match: (p: string) => p.startsWith("/voortgang") },
];

export default function BottomNav() {
  const path = usePathname();
  const { state } = useStore();
  // Tijdens een training: focusmodus zonder navigatie (de workoutmodus heeft een eigen balk)
  if (state.activeWorkout && path.startsWith("/training")) return null;
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/90 backdrop-blur-xl">
      <ul className="mx-auto flex max-w-md items-stretch justify-between px-2">
        {ITEMS.map(({ href, label, icon: Icon, match }) => {
          const active = match(path);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className={`relative flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold transition-colors ${
                  active ? "text-lime" : "text-muted hover:text-soft"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.3 : 1.8} />
                <span>{label}</span>
                {href === "/schemas" && state.activeWorkout && (
                  <span className="absolute right-[calc(50%-18px)] top-2 h-2 w-2 rounded-full bg-lime ring-2 ring-bg" aria-label="Training bezig" />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
