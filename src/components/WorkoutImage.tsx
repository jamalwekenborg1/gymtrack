import type { Muscle, Program, ProgramDay } from "@/lib/types";
import { getExercise } from "@/lib/exercises";
import { MuscleMap } from "./ExerciseImage";

/** Spierkaart van een hele training: meest getrainde spieren fel, overige gedimd. */
export function musclesFor(days: ProgramDay[]): { primary: Muscle[]; secondary: Muscle[] } {
  const count = new Map<Muscle, number>();
  const sec = new Set<Muscle>();
  for (const d of days)
    for (const pe of d.exercises) {
      const ex = getExercise(pe.exerciseId);
      if (!ex) continue;
      ex.primary.forEach((m) => count.set(m, (count.get(m) ?? 0) + 1));
      ex.secondary.forEach((m) => sec.add(m));
    }
  const sorted = [...count.entries()].sort((a, b) => b[1] - a[1]);
  const max = sorted[0]?.[1] ?? 0;
  const primary = sorted.filter(([, n], i) => i < 3 || n >= Math.max(2, max / 2)).map(([m]) => m);
  const secondary = [...new Set([...sorted.map(([m]) => m), ...sec])].filter((m) => !primary.includes(m));
  return { primary, secondary };
}

export default function WorkoutImage({ program, days, className = "" }: { program: Program; days?: ProgramDay[]; className?: string }) {
  const { primary, secondary } = musclesFor(days ?? program.days);
  return (
    <MuscleMap
      id={`w-${program.id}`}
      primary={primary}
      secondary={secondary}
      variant="hero"
      className={className}
      label={`Afbeelding: getrainde spieren in ${program.name}`}
    />
  );
}
