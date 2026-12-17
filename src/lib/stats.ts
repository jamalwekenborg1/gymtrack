import type { WorkoutLog, LoggedSet } from "./types";
import { getExercise } from "./exercises";
import { startOfWeek } from "./utils";

/** Oefeningen met tijdregistratie waarbij een lagere tijd beter is (sprints/agility-tests). */
export const LOWER_IS_BETTER = new Set([
  "sprint-20m", "flying-sprint", "t-drill", "shuttle-5-10-5",
  "sprint-10m", "sprint-40m", "resisted-sprint", "hill-sprint", "reaction-sprint",
  "zigzag-cones", "illinois-agility", "rowing-2k",
]);

export function e1rm(weight: number, reps: number): number {
  if (weight <= 0 || reps <= 0) return 0;
  if (reps === 1) return weight;
  return weight * (1 + Math.min(reps, 15) / 30);
}

export function setVolume(s: LoggedSet) {
  return s.weight * s.reps;
}

export function logVolume(log: WorkoutLog): number {
  let v = 0;
  for (const ex of log.exercises) {
    const t = getExercise(ex.exerciseId)?.tracking;
    if (t === "time") continue;
    for (const s of ex.sets) v += setVolume(s);
  }
  return v;
}

export function logSetCount(log: WorkoutLog): number {
  return log.exercises.reduce((a, e) => a + e.sets.length, 0);
}

export interface SessionPoint {
  date: number;
  logId: string;
  maxWeight: number;
  e1rm: number;
  volume: number;
  maxReps: number;
  totalReps: number;
  best: number; // beste prestatie volgens tracking-type
}

export function exerciseSessions(history: WorkoutLog[], exerciseId: string): SessionPoint[] {
  const ex = getExercise(exerciseId);
  const lower = LOWER_IS_BETTER.has(exerciseId);
  const pts: SessionPoint[] = [];
  for (const log of history) {
    const entries = log.exercises.filter((e) => e.exerciseId === exerciseId);
    const sets = entries.flatMap((e) => e.sets);
    if (!sets.length) continue;
    const maxWeight = Math.max(...sets.map((s) => s.weight));
    const best1rm = Math.max(...sets.map((s) => e1rm(s.weight, s.reps)));
    const volume = sets.reduce((a, s) => a + setVolume(s), 0);
    const maxReps = Math.max(...sets.map((s) => s.reps));
    const totalReps = sets.reduce((a, s) => a + s.reps, 0);
    let best: number;
    if (ex?.tracking === "time") {
      const times = sets.map((s) => s.reps).filter((r) => r > 0);
      best = lower ? Math.min(...times) : Math.max(...times);
    } else if (ex?.tracking === "reps") {
      best = maxWeight > 0 ? best1rm : maxReps;
    } else {
      best = best1rm;
    }
    pts.push({ date: log.startedAt, logId: log.id, maxWeight, e1rm: best1rm, volume, maxReps, totalReps, best });
  }
  return pts.sort((a, b) => a.date - b.date);
}

export interface PersonalRecord {
  exerciseId: string;
  maxWeight: { weight: number; reps: number; date: number } | null;
  bestE1rm: { value: number; weight: number; reps: number; date: number } | null;
  maxReps: { reps: number; weight: number; date: number } | null;
  bestTime: { seconds: number; date: number } | null;
  maxVolume: { value: number; date: number } | null;
  sessions: number;
  lastDate: number;
}

export function personalRecords(history: WorkoutLog[]): Map<string, PersonalRecord> {
  const map = new Map<string, PersonalRecord>();
  const sorted = [...history].sort((a, b) => a.startedAt - b.startedAt);
  for (const log of sorted) {
    const seen = new Set<string>();
    for (const entry of log.exercises) {
      const id = entry.exerciseId;
      const ex = getExercise(id);
      let pr = map.get(id);
      if (!pr) {
        pr = { exerciseId: id, maxWeight: null, bestE1rm: null, maxReps: null, bestTime: null, maxVolume: null, sessions: 0, lastDate: 0 };
        map.set(id, pr);
      }
      if (!seen.has(id)) {
        pr.sessions++;
        seen.add(id);
      }
      pr.lastDate = log.startedAt;
      let vol = 0;
      for (const s of entry.sets) {
        if (ex?.tracking === "time") {
          if (s.reps <= 0) continue;
          const lower = LOWER_IS_BETTER.has(id);
          if (!pr.bestTime || (lower ? s.reps < pr.bestTime.seconds : s.reps > pr.bestTime.seconds)) {
            pr.bestTime = { seconds: s.reps, date: log.startedAt };
          }
          continue;
        }
        vol += setVolume(s);
        if (s.weight > 0 && (!pr.maxWeight || s.weight > pr.maxWeight.weight || (s.weight === pr.maxWeight.weight && s.reps > pr.maxWeight.reps))) {
          pr.maxWeight = { weight: s.weight, reps: s.reps, date: log.startedAt };
        }
        const est = e1rm(s.weight, s.reps);
        if (est > 0 && (!pr.bestE1rm || est > pr.bestE1rm.value)) {
          pr.bestE1rm = { value: est, weight: s.weight, reps: s.reps, date: log.startedAt };
        }
        if (!pr.maxReps || s.reps > pr.maxReps.reps) {
          pr.maxReps = { reps: s.reps, weight: s.weight, date: log.startedAt };
        }
      }
      if (vol > 0 && (!pr.maxVolume || vol > pr.maxVolume.value)) {
        pr.maxVolume = { value: vol, date: log.startedAt };
      }
    }
  }
  return map;
}

export interface NewPR {
  exerciseId: string;
  type: "gewicht" | "1RM" | "herhalingen" | "tijd";
  label: string;
}

/** Bepaalt welke PR's in `log` gezet zijn t.o.v. de eerdere historie. */
export function detectPRs(previous: WorkoutLog[], log: WorkoutLog): NewPR[] {
  const before = personalRecords(previous);
  const after = personalRecords([...previous, log]);
  const out: NewPR[] = [];
  for (const entry of log.exercises) {
    const id = entry.exerciseId;
    if (out.some((p) => p.exerciseId === id)) continue;
    const a = after.get(id);
    const b = before.get(id);
    if (!a || !b) continue; // eerste keer telt niet als PR
    const ex = getExercise(id);
    if (ex?.tracking === "time") {
      if (a.bestTime && (!b.bestTime || a.bestTime.seconds !== b.bestTime.seconds))
        out.push({ exerciseId: id, type: "tijd", label: `${a.bestTime.seconds} s` });
    } else if (a.maxWeight && (!b.maxWeight || a.maxWeight.weight > b.maxWeight.weight)) {
      out.push({ exerciseId: id, type: "gewicht", label: `${a.maxWeight.weight} kg × ${a.maxWeight.reps}` });
    } else if (a.bestE1rm && b.bestE1rm && a.bestE1rm.value > b.bestE1rm.value + 0.01) {
      out.push({ exerciseId: id, type: "1RM", label: `e1RM ${Math.round(a.bestE1rm.value)} kg` });
    } else if (a.maxReps && b.maxReps && a.maxReps.reps > b.maxReps.reps && (ex?.tracking === "reps")) {
      out.push({ exerciseId: id, type: "herhalingen", label: `${a.maxReps.reps} herhalingen` });
    }
  }
  return out;
}

export function lastSetsFor(history: WorkoutLog[], exerciseId: string): LoggedSet[] | null {
  for (let i = history.length - 1; i >= 0; i--) {
    const e = history[i].exercises.find((x) => x.exerciseId === exerciseId);
    if (e && e.sets.length) return e.sets;
  }
  return null;
}

export function workoutsThisWeek(history: WorkoutLog[]): WorkoutLog[] {
  const s = startOfWeek().getTime();
  return history.filter((l) => l.startedAt >= s);
}

/** Aantal opeenvolgende weken (t/m deze of vorige week) met minstens één training. */
export function weekStreak(history: WorkoutLog[]): number {
  if (!history.length) return 0;
  const weeks = new Set(history.map((l) => startOfWeek(new Date(l.startedAt)).getTime()));
  let cur = startOfWeek();
  if (!weeks.has(cur.getTime())) cur = new Date(cur.getTime() - 7 * 864e5);
  let n = 0;
  while (weeks.has(startOfWeek(cur).getTime())) {
    n++;
    cur = new Date(cur.getTime() - 7 * 864e5);
  }
  return n;
}

export function weeklyVolume(history: WorkoutLog[], weeks = 8): { week: number; volume: number; count: number }[] {
  const start = startOfWeek();
  const out = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const ws = new Date(start);
    ws.setDate(ws.getDate() - i * 7);
    const we = ws.getTime() + 7 * 864e5;
    const logs = history.filter((l) => l.startedAt >= ws.getTime() && l.startedAt < we);
    out.push({ week: ws.getTime(), volume: logs.reduce((a, l) => a + logVolume(l), 0), count: logs.length });
  }
  return out;
}

/** Laatste sessie waarin deze oefening is uitgevoerd (datum + sets). */
export function lastSessionFor(history: WorkoutLog[], exerciseId: string): { date: number; sets: LoggedSet[] } | null {
  for (let i = history.length - 1; i >= 0; i--) {
    const e = history[i].exercises.find((x) => x.exerciseId === exerciseId);
    if (e && e.sets.length) return { date: history[i].startedAt, sets: e.sets };
  }
  return null;
}
