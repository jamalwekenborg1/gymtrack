"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Library, ClipboardList, Dumbbell, ChartLine, User } from "lucide-react";
import { useStore } from "@/lib/store";

const ITEMS = [
  { href: "/", label: "Home", icon: House },
  { href: "/bibliotheek", label: "Oefeningen", icon: Library },
  { href: "/schemas", label: "Schema's", icon: ClipboardList },
  { href: "/training", label: "Train", icon: Dumbbell, primary: true },
  { href: "/voortgang", label: "Voortgang", icon: ChartLine },
  { href: "/profiel", label: "Profiel", icon: User },
];

export default function BottomNav() {
  const path = usePathname();
  const { state } = useStore();
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/85 backdrop-blur-xl">
      <ul className="mx-auto flex max-w-md items-stretch justify-between px-1">
        {ITEMS.map(({ href, label, icon: Icon, primary }) => {
          const active = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold tracking-wide transition-colors ${
                  active ? "text-lime" : "text-muted hover:text-soft"
                }`}
                aria-current={active ? "page" : undefined}
              >
                {primary ? (
                  <span
                    className={`relative -my-[5px] flex h-8 w-12 items-center justify-center rounded-xl ${
                      active ? "bg-lime text-black" : "bg-lime/15 text-lime"
                    }`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={2.4} />
                    {state.activeWorkout && (
                      <span className="absolute -right-1 -top-1 h-2.5 w-2.5 animate-pulse rounded-full bg-lime ring-2 ring-bg" />
                    )}
                  </span>
                ) : (
                  <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.4 : 1.8} />
                )}
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
