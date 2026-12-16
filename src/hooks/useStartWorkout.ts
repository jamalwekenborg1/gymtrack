"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { useStore, type StartWorkoutInput } from "@/lib/store";

export function useStartWorkout() {
  const { state, startWorkout, getProgram } = useStore();
  const router = useRouter();

  const start = useCallback(
    (input: StartWorkoutInput) => {
      if (state.activeWorkout) {
        const ok = window.confirm(
          `Je bent nog bezig met "${state.activeWorkout.name}". Wil je die training stoppen (niet opslaan) en een nieuwe starten?`
        );
        if (!ok) {
          router.push("/training");
          return;
        }
      }
      startWorkout(input);
      router.push("/training");
    },
    [state.activeWorkout, startWorkout, router]
  );

  const startDay = useCallback(
    (programId: string, dayId: string) => {
      const p = getProgram(programId);
      const d = p?.days.find((x) => x.id === dayId);
      if (!p || !d) return;
      start({ name: `${d.name}`, programId, dayId, exercises: d.exercises });
    },
    [getProgram, start]
  );

  return { start, startDay };
}
