import type { AppState, Checkin, SleepEntry } from "./types";

export const CHECKIN_FIELDS = [
  { key: "sleepQuality", label: "Slaapkwaliteit", low: "Slecht", high: "Uitstekend", inverse: false },
  { key: "energy", label: "Energie", low: "Leeg", high: "Vol energie", inverse: false },
  { key: "soreness", label: "Spierpijn", low: "Geen", high: "Veel", inverse: true },
  { key: "stress", label: "Stress", low: "Ontspannen", high: "Veel stress", inverse: true },
  { key: "fatigue", label: "Vermoeidheid", low: "Fit", high: "Uitgeput", inverse: true },
] as const;

export type CheckinKey = (typeof CHECKIN_FIELDS)[number]["key"];

const WEIGHTS: Record<CheckinKey | "sleep", number> = {
  sleep: 35,
  sleepQuality: 15,
  energy: 15,
  soreness: 15,
  stress: 10,
  fatigue: 10,
};

export function dateKey(ts: number | Date = Date.now()): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function keyToDate(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: string, n: number): string {
  const d = keyToDate(key);
  d.setDate(d.getDate() + n);
  return dateKey(d);
}

/** Totale slaap (uren) van de nacht die eindigt op deze datum (op basis van de wektijd). */
export function sleepHoursOn(entries: SleepEntry[], key: string): number | null {
  const list = entries.filter((e) => dateKey(e.end) === key);
  if (!list.length) return null;
  return list.reduce((a, e) => a + (e.end - e.start), 0) / 3_600_000;
}

export function checkinOn(checkins: Checkin[], key: string): Checkin | undefined {
  return checkins.find((c) => c.date === key);
}

export interface ScorePart {
  key: CheckinKey | "sleep" | "load";
  label: string;
  /** 0–100, hoger = beter hersteld */
  value: number;
  weight: number;
}

export interface RecoveryScore {
  score: number;
  parts: ScorePart[];
  /** Aftrek door recente trainingsbelasting */
  loadPenalty: number;
}

const clamp = (v: number, a = 0, b = 100) => Math.min(b, Math.max(a, v));

/** Slaapduur naar 0–100: 4 uur of minder = 0, 8 uur of meer = 100. */
export function sleepToScore(hours: number) {
  return clamp(((hours - 4) / 4) * 100);
}

/** Recente trainingsbelasting: aantal trainingsdagen in de 3 dagen vóór deze datum. */
function loadPenalty(state: Pick<AppState, "history">, key: string): number {
  const days = new Set(state.history.map((l) => dateKey(l.startedAt)));
  const prev = [1, 2, 3].map((n) => days.has(addDays(key, -n)));
  let p = 0;
  if (prev[0]) p += 4; // gisteren getraind
  if (prev[0] && prev[1]) p += 3; // twee dagen achter elkaar
  if (prev[0] && prev[1] && prev[2]) p += 3; // drie dagen achter elkaar
  return p;
}

/**
 * Indicatieve herstelscore (0–100) voor een dag.
 * Gewogen gemiddelde van slaapduur en de ingevulde check-in, minus een kleine aftrek voor
 * opeenvolgende trainingsdagen. Ontbrekende onderdelen tellen niet mee. Geen gegevens = null.
 */
export function recoveryScore(state: Pick<AppState, "sleep" | "checkins" | "history">, key = dateKey()): RecoveryScore | null {
  const parts: ScorePart[] = [];
  const hours = sleepHoursOn(state.sleep, key);
  if (hours !== null) parts.push({ key: "sleep", label: "Slaapduur", value: sleepToScore(hours), weight: WEIGHTS.sleep });
  const c = checkinOn(state.checkins, key);
  if (c) {
    for (const f of CHECKIN_FIELDS) {
      const v = c[f.key];
      if (v === null) continue;
      const norm = ((v - 1) / 4) * 100;
      parts.push({ key: f.key, label: f.label, value: f.inverse ? 100 - norm : norm, weight: WEIGHTS[f.key] });
    }
  }
  if (!parts.length) return null;
  const totalW = parts.reduce((a, p) => a + p.weight, 0);
  const base = parts.reduce((a, p) => a + p.value * p.weight, 0) / totalW;
  const pen = loadPenalty(state, key);
  return { score: Math.round(clamp(base - pen)), parts, loadPenalty: pen };
}

export interface RecoveryAdvice {
  level: "hoog" | "goed" | "matig" | "laag";
  title: string;
  text: string;
  /** Mag het gewicht omhoog volgens de herstelindicatie? */
  allowIncrease: boolean;
  /** Passende kant-en-klare trainingen */
  workoutIds: string[];
}

export function adviceFor(score: number): RecoveryAdvice {
  if (score >= 75)
    return {
      level: "hoog",
      title: "Goed hersteld",
      text: "Prima dag voor een zware training. Voorstellen om het gewicht te verhogen kun je volgen.",
      allowIncrease: true,
      workoutIds: [],
    };
  if (score >= 55)
    return {
      level: "goed",
      title: "Voldoende hersteld",
      text: "Train zoals gepland. Verhoog alleen als de vorige sessie soepel ging (RIR 2 of meer).",
      allowIncrease: true,
      workoutIds: [],
    };
  if (score >= 35)
    return {
      level: "matig",
      title: "Matig hersteld",
      text: "Houd gewichten gelijk en laat 2–3 herhalingen in reserve, of kies een lichtere sessie.",
      allowIncrease: false,
      workoutIds: ["w-thuis-mobiliteit", "w-core"],
    };
  return {
    level: "laag",
    title: "Weinig hersteld",
    text: "Neem een rustdag of doe alleen lichte mobiliteit en herstel. Zware sets kunnen beter wachten.",
    allowIncrease: false,
    workoutIds: ["w-sport-herstel", "w-thuis-mobiliteit"],
  };
}

export interface PeriodStats {
  days: number;
  nights: number;
  avgSleep: number | null;
  avgQuality: number | null;
  avgScore: number | null;
  checkins: number;
  series: { key: string; hours: number | null; score: number | null }[];
}

export function periodStats(state: Pick<AppState, "sleep" | "checkins" | "history">, days: number, end = dateKey()): PeriodStats {
  const series = Array.from({ length: days }, (_, i) => {
    const key = addDays(end, i - days + 1);
    return { key, hours: sleepHoursOn(state.sleep, key), score: recoveryScore(state, key)?.score ?? null };
  });
  const keys = new Set(series.map((s) => s.key));
  const hours = series.map((s) => s.hours).filter((h): h is number => h !== null);
  const scores = series.map((s) => s.score).filter((h): h is number => h !== null);
  const cis = state.checkins.filter((c) => keys.has(c.date));
  const q = cis.map((c) => c.sleepQuality).filter((v): v is number => v !== null);
  const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  return { days, nights: hours.length, avgSleep: avg(hours), avgQuality: avg(q), avgScore: avg(scores), checkins: cis.length, series };
}

export function formatHours(h: number): string {
  const m = Math.round(h * 60);
  return `${Math.floor(m / 60)}u ${String(m % 60).padStart(2, "0")}m`;
}
