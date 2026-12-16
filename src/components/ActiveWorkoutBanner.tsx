"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Dumbbell, ChevronRight } from "lucide-react";
import { useStore } from "@/lib/store";
import { formatDuration } from "@/lib/utils";

export default function ActiveWorkoutBanner() {
  const { state } = useStore();
  const path = usePathname();
  const [now, setNow] = useState(() => Date.now());
  const w = state.activeWorkout;
  useEffect(() => {
    if (!w) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [w]);
  if (!w || path.startsWith("/training") || state.rest) return null;
  const done = w.exercises.reduce((a, e) => a + e.sets.filter((s) => s.done).length, 0);
  const total = w.exercises.reduce((a, e) => a + e.sets.length, 0);
  return (
    <div className="fixed inset-x-0 bottom-[68px] z-30 px-3 safe-bottom pointer-events-none">
      <Link
        href="/training"
        className="pointer-events-auto mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-lime/30 bg-surface-2/95 p-3 shadow-2xl backdrop-blur animate-slide-up"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime text-black">
          <Dumbbell className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold">{w.name}</span>
          <span className="block text-xs text-muted">
            Bezig · {formatDuration((now - w.startedAt) / 1000)} · {done}/{total} sets
          </span>
        </span>
        <span className="text-xs font-bold text-lime">Hervat</span>
        <ChevronRight className="h-4 w-4 text-lime" />
      </Link>
    </div>
  );
}
