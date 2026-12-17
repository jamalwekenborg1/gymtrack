import Link from "next/link";
import { Clock, CalendarDays, ListChecks } from "lucide-react";
import WorkoutImage from "./WorkoutImage";
import { LEVEL_NAME } from "@/lib/exercises";
import { CATEGORY_LABEL, isWorkout, programCategory } from "@/lib/programs";
import type { Program } from "@/lib/types";

export function estimateMinutes(p: Program, dayIndex = 0) {
  if (p.duration && isWorkout(p)) return p.duration;
  const d = p.days[dayIndex] ?? p.days[0];
  if (!d) return 0;
  const sec = d.exercises.reduce((a, e) => a + e.sets * (45 + e.rest), 0) + 300;
  return Math.max(10, Math.round(sec / 60 / 5) * 5);
}

export default function TrainingCard({ p, active }: { p: Program; active?: boolean }) {
  const workout = isWorkout(p);
  const exCount = workout ? p.days[0]?.exercises.length ?? 0 : p.days.reduce((a, d) => a + d.exercises.length, 0);
  return (
    <Link
      href={`/schemas/bekijk?id=${p.id}`}
      className={`block overflow-hidden rounded-3xl border bg-surface active:scale-[0.99] ${active ? "border-lime" : "border-line"}`}
    >
      <WorkoutImage program={p} className="h-36 w-full" />
      <div className="p-4">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
          {p.custom ? "Eigen training" : CATEGORY_LABEL[programCategory(p)]} · {LEVEL_NAME[p.level]}
          {active && <span className="text-lime"> · Actief</span>}
        </div>
        <h3 className="mt-1 text-lg font-bold leading-snug">{p.name}</h3>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-soft">
          {workout ? (
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-muted" /> ±{estimateMinutes(p)} min
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5 text-muted" /> {p.daysPerWeek}× per week
            </span>
          )}
          <span className="flex items-center gap-1">
            <ListChecks className="h-3.5 w-3.5 text-muted" /> {exCount} oefeningen
          </span>
        </div>
      </div>
    </Link>
  );
}
