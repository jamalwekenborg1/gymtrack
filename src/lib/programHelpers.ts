import type { ProgramDay } from "./types";
import { getExercise } from "./exercises";

export type Row = [exerciseId: string, sets: number, reps: string, rest?: number];

export function day(id: string, name: string, focus: string, rows: Row[]): ProgramDay {
  return {
    id,
    name,
    focus,
    exercises: rows.map(([exerciseId, sets, reps, rest]) => ({
      exerciseId,
      sets,
      reps,
      rest: rest ?? getExercise(exerciseId)?.rest ?? 90,
    })),
  };
}
