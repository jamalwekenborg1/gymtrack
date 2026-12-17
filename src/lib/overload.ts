import type { Exercise, LoggedSet, WorkoutLog } from "./types";
import { getExercise } from "./exercises";
import { setVolume } from "./stats";

export type SuggestionKind = "increase" | "reps" | "hold" | "deload";

export interface Suggestion {
  exerciseId: string;
  /** startedAt van de laatste sessie (sleutel voor accepteren/afwijzen) */
  basedOn: number;
  kind: SuggestionKind;
  /** Voorgesteld gewicht (kg; extra kg bij lichaamsgewicht) en herhalingen per set */
  weight: number;
  reps: number;
  current: { weight: number; reps: number };
  reason: string;
  /** Vergelijking laatste vs. vorige sessie */
  last: { date: number; sets: LoggedSet[]; volume: number };
  previous: { date: number; sets: LoggedSet[]; volume: number } | null;
  avgRir: number | null;
  range: [number, number] | null;
}

interface Session {
  date: number;
  sets: LoggedSet[];
  targetReps?: string;
}

function sessionsFor(history: WorkoutLog[], exerciseId: string): Session[] {
  const out: Session[] = [];
  for (const log of history) {
    const entries = log.exercises.filter((e) => e.exerciseId === exerciseId);
    const sets = entries.flatMap((e) => e.sets);
    if (sets.length) out.push({ date: log.startedAt, sets, targetReps: entries.find((e) => e.targetReps)?.targetReps });
  }
  return out.sort((a, b) => a.date - b.date);
}

/** "8-12" → [8, 12]; "10" → [10, 10]; tijd/onbekend → null */
export function parseRange(s?: string): [number, number] | null {
  if (!s || /s|sec|min|m\b/i.test(s.replace(/sets?/i, ""))) return null;
  const m = s.match(/(\d+)\s*[-–]\s*(\d+)/);
  if (m) return [Number(m[1]), Number(m[2])];
  const n = s.match(/^\s*(\d+)\s*$/);
  return n ? [Number(n[1]), Number(n[1])] : null;
}

/** Gewichtsstap per oefening op basis van materiaal en spiergroep. */
export function increment(ex: Exercise, weight: number): number {
  const lower = ex.group === "benen" || ex.group === "billen";
  if (ex.gear.includes("barbell")) return lower && weight >= 60 ? 5 : 2.5;
  if (ex.gear.includes("dumbbells") || ex.gear.includes("kettlebell")) return 2;
  if (weight < 20) return 1;
  return 2.5;
}

const roundTo = (v: number, step: number) => Math.round(v / step) * step;
const vol = (sets: LoggedSet[]) => sets.reduce((a, s) => a + setVolume(s), 0);
const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1).replace(".", ","));

/**
 * Progressive-overloadvoorstel op basis van de laatste sessie(s), RIR en (optioneel) herstel.
 * Dubbele progressie: eerst herhalingen opbouwen binnen het bereik, daarna gewicht omhoog.
 */
export function suggestFor(history: WorkoutLog[], exerciseId: string, allowIncrease: boolean | null): Suggestion | null {
  const ex = getExercise(exerciseId);
  if (!ex || ex.tracking === "time") return null;
  const sessions = sessionsFor(history, exerciseId);
  const last = sessions[sessions.length - 1];
  if (!last) return null;
  const prevS = sessions.length > 1 ? sessions[sessions.length - 2] : null;

  const top = Math.max(...last.sets.map((s) => s.weight));
  const working = last.sets.filter((s) => s.weight === top);
  const minReps = Math.min(...working.map((s) => s.reps));
  const rirs = working.map((s) => s.rir).filter((r): r is number => typeof r === "number");
  const avgRir = rirs.length ? rirs.reduce((a, b) => a + b, 0) / rirs.length : null;
  const range = parseRange(last.targetReps);
  const lo = range?.[0] ?? working[0].reps;
  const hi = range?.[1] ?? working[0].reps;

  const base = {
    exerciseId,
    basedOn: last.date,
    current: { weight: top, reps: minReps },
    last: { date: last.date, sets: last.sets, volume: vol(last.sets) },
    previous: prevS ? { date: prevS.date, sets: prevS.sets, volume: vol(prevS.sets) } : null,
    avgRir,
    range,
  };
  const recoveryBlocks = allowIncrease === false;
  const rirTxt = avgRir !== null ? ` (gem. RIR ${fmt(Math.round(avgRir * 10) / 10)})` : "";

  // Lichaamsgewicht-oefeningen zonder extra gewicht: herhalingen opbouwen
  if (ex.tracking === "reps" && top === 0) {
    if (recoveryBlocks)
      return { ...base, kind: "hold", weight: 0, reps: minReps, reason: "Je herstel is vandaag beperkt: herhaal je vorige aantal herhalingen." };
    if (avgRir !== null && avgRir < 1)
      return { ...base, kind: "hold", weight: 0, reps: minReps, reason: `Je zat dicht tegen falen${rirTxt}. Herhaal dit aantal tot het makkelijker gaat.` };
    const add = avgRir !== null && avgRir >= 3 ? 2 : 1;
    return { ...base, kind: "reps", weight: 0, reps: minReps + add, reason: `Alle sets gehaald${rirTxt}. Probeer ${add} herhaling${add > 1 ? "en" : ""} meer per set.` };
  }

  const step = increment(ex, top);
  const hitTop = working.length > 0 && working.every((s) => s.reps >= hi);
  const belowRange = working.some((s) => s.reps < lo);

  // Twee sessies op rij onder het bereik bij hetzelfde gewicht → lichte deload
  if (belowRange && prevS) {
    const prevTop = Math.max(...prevS.sets.map((s) => s.weight));
    const prevBelow = prevS.sets.filter((s) => s.weight === prevTop).some((s) => s.reps < lo);
    if (prevTop === top && prevBelow) {
      const w = Math.max(0, roundTo(top * 0.9, step));
      return { ...base, kind: "deload", weight: w, reps: lo, reason: `Twee sessies op rij onder ${lo} herhalingen op ${fmt(top)} kg. Zak ±10% en bouw opnieuw op.` };
    }
  }
  if (belowRange)
    return { ...base, kind: "hold", weight: top, reps: lo, reason: `Niet alle sets haalden ${lo} herhalingen. Houd ${fmt(top)} kg aan en mik op minstens ${lo}.` };

  if (hitTop) {
    if (avgRir !== null && avgRir < 1)
      return { ...base, kind: "hold", weight: top, reps: hi, reason: `Alle sets gehaald, maar tot (bijna) falen${rirTxt}. Herhaal ${fmt(top)} kg tot je 1–2 herhalingen over hebt.` };
    if (recoveryBlocks)
      return { ...base, kind: "hold", weight: top, reps: hi, reason: `Je bent klaar voor meer gewicht, maar je herstelscore is laag. Houd vandaag ${fmt(top)} kg aan.` };
    const jump = avgRir !== null && avgRir >= 3 ? step * 2 : step;
    return {
      ...base,
      kind: "increase",
      weight: top + jump,
      reps: lo,
      reason: `Alle sets ${hi}+ herhalingen${rirTxt}. Verhoog met ${fmt(jump)} kg en begin weer op ${lo} herhalingen.`,
    };
  }

  // Binnen het bereik: herhalingen opbouwen
  if (recoveryBlocks)
    return { ...base, kind: "hold", weight: top, reps: minReps, reason: "Je herstel is vandaag beperkt: herhaal je vorige prestatie." };
  return {
    ...base,
    kind: "reps",
    weight: top,
    reps: Math.min(hi, minReps + 1),
    reason: `Blijf op ${fmt(top)} kg en probeer per set 1 herhaling meer, tot ${hi} herhalingen.`,
  };
}

/** Voorstellen voor alle oefeningen die in de afgelopen `days` dagen getraind zijn, nieuwste eerst. */
export function allSuggestions(history: WorkoutLog[], allowIncrease: boolean | null, days = 60): Suggestion[] {
  const since = Date.now() - days * 86_400_000;
  const ids = new Set<string>();
  for (const l of history) if (l.startedAt >= since) l.exercises.forEach((e) => ids.add(e.exerciseId));
  return [...ids]
    .map((id) => suggestFor(history, id, allowIncrease))
    .filter((s): s is Suggestion => !!s)
    .sort((a, b) => b.basedOn - a.basedOn);
}

export const KIND_LABEL: Record<SuggestionKind, string> = {
  increase: "Gewicht omhoog",
  reps: "Meer herhalingen",
  hold: "Gelijk houden",
  deload: "Lichte deload",
};
