"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type {
  ActiveWorkout,
  AppState,
  Checkin,
  OverloadDecision,
  SleepEntry,
  PlanSlot,
  Profile,
  Program,
  ReminderSettings,
  ProgramExercise,
  WorkoutLog,
} from "./types";
import { PROGRAMS } from "./programs";
import { getExercise } from "./exercises";
import { uid } from "./utils";
import { clearPhotos, deleteWorkoutPhotos } from "./photos";

export const STORAGE_KEY = "gymtrack:v1";

export const DEFAULT_REMINDERS: ReminderSettings = {
  training: false,
  trainingTime: "17:30",
  sleep: false,
  sleepTime: "22:30",
  wake: false,
  wakeTime: "07:30",
};

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
function sanitizeReminders(raw: unknown): ReminderSettings {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<ReminderSettings>;
  const t = (v: unknown, d: string) => (typeof v === "string" && TIME_RE.test(v) ? v : d);
  return {
    training: r.training === true,
    trainingTime: t(r.trainingTime, DEFAULT_REMINDERS.trainingTime),
    sleep: r.sleep === true,
    sleepTime: t(r.sleepTime, DEFAULT_REMINDERS.sleepTime),
    wake: r.wake === true,
    wakeTime: t(r.wakeTime, DEFAULT_REMINDERS.wakeTime),
  };
}

export const DEFAULT_PROFILE: Profile = {
  name: "",
  age: null,
  bodyweight: null,
  height: null,
  goal: "spiermassa",
  level: "beginner",
  weeklyTarget: 3,
  trainingDays: [0, 2, 4],
  defaultRest: 90,
  sound: true,
  vibration: true,
  strengthGoals: [],
  bodyweightTarget: null,
  reminders: DEFAULT_REMINDERS,
};

export const DEFAULT_STATE: AppState = {
  version: 1,
  profile: DEFAULT_PROFILE,
  customPrograms: [],
  activeProgramId: null,
  plan: [null, null, null, null, null, null, null],
  activeWorkout: null,
  history: [],
  rest: null,
  favorites: [],
  overload: {},
  sleep: [],
  sleepStart: null,
  checkins: [],
};

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const score = (v: unknown) => (isNum(v) && v >= 1 && v <= 5 ? Math.round(v) : null);

function sanitizeOverload(raw: unknown): Record<string, OverloadDecision> {
  if (!raw || typeof raw !== "object") return {};
  const out: Record<string, OverloadDecision> = {};
  for (const [k, v] of Object.entries(raw as Record<string, Partial<OverloadDecision>>)) {
    if (v && isNum(v.basedOn) && isNum(v.weight) && isNum(v.reps) && (v.status === "accepted" || v.status === "rejected"))
      out[k] = { exerciseId: k, basedOn: v.basedOn, status: v.status, weight: v.weight, reps: v.reps, decidedAt: isNum(v.decidedAt) ? v.decidedAt : 0 };
  }
  return out;
}

function sanitizeSleep(raw: unknown): SleepEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((e): e is SleepEntry => !!e && isNum(e.start) && isNum(e.end) && e.end > e.start)
    .map((e) => ({ id: typeof e.id === "string" ? e.id : uid(), start: e.start, end: e.end }))
    .sort((a, b) => a.start - b.start);
}

function sanitizeCheckins(raw: unknown): Checkin[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((c): c is Checkin => !!c && typeof c.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(c.date))
    .map((c) => ({
      date: c.date,
      sleepQuality: score(c.sleepQuality),
      soreness: score(c.soreness),
      stress: score(c.stress),
      energy: score(c.energy),
      fatigue: score(c.fatigue),
      updatedAt: isNum(c.updatedAt) ? c.updatedAt : 0,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

const DEFAULT_SPREAD: Record<number, number[]> = {
  1: [2],
  2: [1, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 4, 5],
  6: [0, 1, 2, 3, 4, 5],
  7: [0, 1, 2, 3, 4, 5, 6],
};

function sanitize(raw: unknown): AppState {
  if (!raw || typeof raw !== "object") return DEFAULT_STATE;
  const r = raw as Partial<AppState>;
  const plan = Array.isArray(r.plan) && r.plan.length === 7 ? r.plan : DEFAULT_STATE.plan;
  return {
    version: 1,
    profile: { ...DEFAULT_PROFILE, ...(r.profile ?? {}), reminders: sanitizeReminders(r.profile?.reminders) },
    customPrograms: Array.isArray(r.customPrograms) ? r.customPrograms : [],
    activeProgramId: r.activeProgramId ?? null,
    plan,
    activeWorkout: r.activeWorkout ?? null,
    history: Array.isArray(r.history) ? r.history : [],
    rest: r.rest && r.rest.endsAt > Date.now() ? r.rest : null,
    favorites: Array.isArray(r.favorites) ? r.favorites.filter((x): x is string => typeof x === "string") : [],
    overload: sanitizeOverload(r.overload),
    sleep: sanitizeSleep(r.sleep),
    sleepStart: isNum(r.sleepStart) && r.sleepStart <= Date.now() + 60000 ? r.sleepStart : null,
    checkins: sanitizeCheckins(r.checkins),
  };
}

export interface StartWorkoutInput {
  name: string;
  programId?: string;
  dayId?: string;
  exercises: ProgramExercise[];
}

interface Store {
  state: AppState;
  hydrated: boolean;
  allPrograms: Program[];
  getProgram: (id: string | null | undefined) => Program | undefined;
  updateProfile: (p: Partial<Profile>) => void;
  saveProgram: (p: Program) => void;
  deleteProgram: (id: string) => void;
  activateProgram: (id: string, days?: number[]) => void;
  deactivateProgram: () => void;
  setPlanSlot: (weekday: number, slot: PlanSlot | null) => void;
  startWorkout: (input: StartWorkoutInput) => void;
  updateWorkout: (fn: (w: ActiveWorkout) => ActiveWorkout) => void;
  finishWorkout: () => WorkoutLog | null;
  discardWorkout: () => void;
  deleteLog: (id: string) => void;
  startRest: (seconds: number, label?: string) => void;
  adjustRest: (delta: number) => void;
  stopRest: () => void;
  toggleFavorite: (exerciseId: string) => void;
  decideOverload: (d: OverloadDecision) => void;
  clearOverload: (exerciseId: string) => void;
  /** Start de slaaptimer; met `at` wordt de starttijd gecorrigeerd */
  startSleep: (at?: number) => void;
  endSleep: () => SleepEntry | null;
  cancelSleep: () => void;
  saveSleep: (e: SleepEntry) => void;
  deleteSleep: (id: string) => void;
  saveCheckin: (c: Checkin) => void;
  importState: (raw: unknown) => void;
  resetAll: () => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const skipSave = useRef(true);

  // Laden uit localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setState(sanitize(JSON.parse(raw)));
    } catch {
      /* corrupte data negeren */
    }
    setHydrated(true);
  }, []);

  // Opslaan bij elke wijziging
  useEffect(() => {
    if (!hydrated) return;
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* opslag vol */
    }
  }, [state, hydrated]);

  // Synchroniseren tussen tabbladen
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          skipSave.current = true;
          setState(sanitize(JSON.parse(e.newValue)));
        } catch {}
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const allPrograms = useMemo(() => [...state.customPrograms, ...PROGRAMS], [state.customPrograms]);
  const getProgram = useCallback(
    (id: string | null | undefined) => (id ? allPrograms.find((p) => p.id === id) : undefined),
    [allPrograms]
  );

  const updateProfile = useCallback((p: Partial<Profile>) => {
    setState((s) => ({ ...s, profile: { ...s.profile, ...p } }));
  }, []);

  const saveProgram = useCallback((p: Program) => {
    setState((s) => {
      const prog = { ...p, custom: true, updatedAt: Date.now() };
      const exists = s.customPrograms.some((x) => x.id === p.id);
      // Verwijderde dagen uit planning halen
      const dayIds = new Set(prog.days.map((d) => d.id));
      const plan = s.plan.map((slot) => (slot && slot.programId === p.id && !dayIds.has(slot.dayId) ? null : slot));
      return {
        ...s,
        plan,
        customPrograms: exists ? s.customPrograms.map((x) => (x.id === p.id ? prog : x)) : [prog, ...s.customPrograms],
      };
    });
  }, []);

  const deleteProgram = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      customPrograms: s.customPrograms.filter((p) => p.id !== id),
      activeProgramId: s.activeProgramId === id ? null : s.activeProgramId,
      plan: s.plan.map((slot) => (slot?.programId === id ? null : slot)),
    }));
  }, []);

  const activateProgram = useCallback((id: string, days?: number[]) => {
    setState((s) => {
      const prog = [...s.customPrograms, ...PROGRAMS].find((p) => p.id === id);
      if (!prog || !prog.days.length) return s;
      const n = Math.min(7, Math.max(1, prog.daysPerWeek || prog.days.length));
      let weekdays = days && days.length ? days : s.profile.trainingDays.length === n ? s.profile.trainingDays : DEFAULT_SPREAD[n];
      weekdays = [...weekdays].sort((a, b) => a - b);
      const plan: (PlanSlot | null)[] = [null, null, null, null, null, null, null];
      weekdays.forEach((wd, i) => {
        plan[wd] = { programId: id, dayId: prog.days[i % prog.days.length].id };
      });
      return { ...s, activeProgramId: id, plan };
    });
  }, []);

  const deactivateProgram = useCallback(() => {
    setState((s) => ({ ...s, activeProgramId: null, plan: [null, null, null, null, null, null, null] }));
  }, []);

  const setPlanSlot = useCallback((weekday: number, slot: PlanSlot | null) => {
    setState((s) => {
      const plan = [...s.plan];
      plan[weekday] = slot;
      return { ...s, plan, activeProgramId: s.activeProgramId ?? slot?.programId ?? null };
    });
  }, []);

  const startWorkout = useCallback((input: StartWorkoutInput) => {
    setState((s) => {
      const lastFor = (exerciseId: string) => {
        for (let i = s.history.length - 1; i >= 0; i--) {
          const e = s.history[i].exercises.find((x) => x.exerciseId === exerciseId);
          if (e && e.sets.length) return { sets: e.sets, at: s.history[i].startedAt };
        }
        return null;
      };
      const w: ActiveWorkout = {
        id: uid(),
        name: input.name,
        startedAt: Date.now(),
        programId: input.programId,
        dayId: input.dayId,
        exercises: input.exercises.map((pe) => {
          const last = lastFor(pe.exerciseId);
          const prev = last?.sets;
          const ex = getExercise(pe.exerciseId);
          // Geaccepteerd progressive-overloadvoorstel: sets vooraf invullen met het nieuwe doel
          const d = s.overload[pe.exerciseId];
          const accepted = d && d.status === "accepted" && last && d.basedOn === last.at ? d : null;
          return {
            id: uid(),
            exerciseId: pe.exerciseId,
            targetReps: pe.reps,
            rest: pe.rest || ex?.rest || s.profile.defaultRest,
            sets: Array.from({ length: Math.max(1, pe.sets) }, (_, i) => {
              if (accepted) return { id: uid(), weight: accepted.weight > 0 ? accepted.weight : null, reps: accepted.reps, done: false };
              const p = prev?.[Math.min(i, prev.length - 1)];
              return { id: uid(), weight: p && p.weight > 0 ? p.weight : null, reps: p ? p.reps : null, done: false };
            }),
          };
        }),
      };
      return { ...s, activeWorkout: w, rest: null };
    });
  }, []);

  const updateWorkout = useCallback((fn: (w: ActiveWorkout) => ActiveWorkout) => {
    setState((s) => (s.activeWorkout ? { ...s, activeWorkout: fn(s.activeWorkout) } : s));
  }, []);

  const stateRef = useRef(state);
  stateRef.current = state;

  const finishWorkout = useCallback((): WorkoutLog | null => {
    const w = stateRef.current.activeWorkout;
    if (!w) return null;
    const log: WorkoutLog = {
      id: w.id,
      name: w.name,
      programId: w.programId,
      dayId: w.dayId,
      startedAt: w.startedAt,
      finishedAt: Date.now(),
      note: w.note,
      exercises: w.exercises
        .map((e) => ({
          exerciseId: e.exerciseId,
          ...(e.targetReps ? { targetReps: e.targetReps } : {}),
          sets: e.sets
            .filter((st) => st.done && (st.reps ?? 0) > 0)
            .map((st) => ({ weight: st.weight ?? 0, reps: st.reps ?? 0, ...(isNum(st.rir) ? { rir: st.rir } : {}) })),
        }))
        .filter((e) => e.sets.length > 0),
    };
    setState((s) => ({
      ...s,
      activeWorkout: null,
      rest: null,
      history: log.exercises.length ? [...s.history, log].sort((a, b) => a.startedAt - b.startedAt) : s.history,
    }));
    // Foto's van oefeningen die niet in de opgeslagen training staan opruimen
    deleteWorkoutPhotos(log.id, log.exercises.map((e) => e.exerciseId));
    return log.exercises.length ? log : null;
  }, []);

  const discardWorkout = useCallback(() => {
    const w = stateRef.current.activeWorkout;
    if (w) deleteWorkoutPhotos(w.id);
    setState((s) => ({ ...s, activeWorkout: null, rest: null }));
  }, []);

  const deleteLog = useCallback((id: string) => {
    deleteWorkoutPhotos(id);
    setState((s) => ({ ...s, history: s.history.filter((l) => l.id !== id) }));
  }, []);

  const startRest = useCallback((seconds: number, label?: string) => {
    setState((s) => ({ ...s, rest: { endsAt: Date.now() + seconds * 1000, duration: seconds, label } }));
  }, []);

  const adjustRest = useCallback((delta: number) => {
    setState((s) => {
      if (!s.rest) return s;
      const endsAt = Math.max(Date.now() + 1000, s.rest.endsAt + delta * 1000);
      return { ...s, rest: { ...s.rest, endsAt, duration: Math.max(1, s.rest.duration + delta) } };
    });
  }, []);

  const stopRest = useCallback(() => setState((s) => ({ ...s, rest: null })), []);

  const toggleFavorite = useCallback((exerciseId: string) => {
    setState((s) => ({
      ...s,
      favorites: s.favorites.includes(exerciseId) ? s.favorites.filter((x) => x !== exerciseId) : [...s.favorites, exerciseId],
    }));
  }, []);

  const decideOverload = useCallback((d: OverloadDecision) => {
    setState((s) => ({ ...s, overload: { ...s.overload, [d.exerciseId]: d } }));
  }, []);

  const clearOverload = useCallback((exerciseId: string) => {
    setState((s) => {
      const o = { ...s.overload };
      delete o[exerciseId];
      return { ...s, overload: o };
    });
  }, []);

  const startSleep = useCallback((at?: number) => {
    setState((s) => {
      if (typeof at === "number") return Number.isFinite(at) && at <= Date.now() ? { ...s, sleepStart: at } : s;
      return s.sleepStart ? s : { ...s, sleepStart: Date.now() };
    });
  }, []);

  const endSleep = useCallback((): SleepEntry | null => {
    const start = stateRef.current.sleepStart;
    if (!start) return null;
    const entry: SleepEntry = { id: uid(), start, end: Math.max(Date.now(), start + 60000) };
    setState((s) => ({ ...s, sleepStart: null, sleep: [...s.sleep, entry].sort((a, b) => a.start - b.start) }));
    return entry;
  }, []);

  const cancelSleep = useCallback(() => setState((s) => ({ ...s, sleepStart: null })), []);

  const saveSleep = useCallback((e: SleepEntry) => {
    if (!(e.end > e.start)) return;
    setState((s) => ({
      ...s,
      sleep: [...s.sleep.filter((x) => x.id !== e.id), e].sort((a, b) => a.start - b.start),
    }));
  }, []);

  const deleteSleep = useCallback((id: string) => {
    setState((s) => ({ ...s, sleep: s.sleep.filter((x) => x.id !== id) }));
  }, []);

  const saveCheckin = useCallback((c: Checkin) => {
    setState((s) => ({
      ...s,
      checkins: [...s.checkins.filter((x) => x.date !== c.date), { ...c, updatedAt: Date.now() }].sort((a, b) => a.date.localeCompare(b.date)),
    }));
  }, []);

  const importState = useCallback((raw: unknown) => {
    setState(sanitize(raw));
  }, []);

  const resetAll = useCallback(() => {
    clearPhotos();
    setState(DEFAULT_STATE);
  }, []);

  const value: Store = {
    state,
    hydrated,
    allPrograms,
    getProgram,
    updateProfile,
    saveProgram,
    deleteProgram,
    activateProgram,
    deactivateProgram,
    setPlanSlot,
    startWorkout,
    updateWorkout,
    finishWorkout,
    discardWorkout,
    deleteLog,
    startRest,
    adjustRest,
    stopRest,
    toggleFavorite,
    decideOverload,
    clearOverload,
    startSleep,
    endSleep,
    cancelSleep,
    saveSleep,
    deleteSleep,
    saveCheckin,
    importState,
    resetAll,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore buiten StoreProvider");
  return c;
}
