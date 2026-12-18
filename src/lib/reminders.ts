import type { AppState, Program, ProgramDay } from "./types";
import { dateKey } from "./recovery";
import { WEEKDAYS_SHORT, weekdayIndex } from "./utils";

export type ReminderKind = "training" | "sleep" | "wake";

export interface Reminder {
  id: string;
  kind: ReminderKind;
  at: number;
  title: string;
  body: string;
  /** Pad binnen de app, zonder basePath */
  url: string;
}

type Ctx = Pick<AppState, "profile" | "plan" | "history" | "sleepStart"> & { getProgram: (id: string | null | undefined) => Program | undefined };

export function atTime(day: Date, hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  const d = new Date(day);
  d.setHours(h, m, 0, 0);
  return d.getTime();
}

/** Trainingsdagen (0 = maandag) uit de actieve planning, anders uit het profiel. */
export function trainingWeekdays(ctx: Ctx): { weekday: number; day?: ProgramDay }[] {
  const planned = ctx.plan
    .map((slot, i) => {
      if (!slot) return null;
      const day = ctx.getProgram(slot.programId)?.days.find((d) => d.id === slot.dayId);
      return { weekday: i, day };
    })
    .filter((x): x is { weekday: number; day: ProgramDay | undefined } => !!x);
  if (planned.length) return planned;
  return [...ctx.profile.trainingDays].sort((a, b) => a - b).map((weekday) => ({ weekday }));
}

export function weekdaysLabel(ctx: Ctx) {
  return trainingWeekdays(ctx)
    .map((t) => WEEKDAYS_SHORT[t.weekday])
    .join(", ");
}

/** Alle herinneringen tussen `from` en `to` (ms). */
export function remindersBetween(ctx: Ctx, from: number, to: number): Reminder[] {
  const r = ctx.profile.reminders;
  const out: Reminder[] = [];
  const train = trainingWeekdays(ctx);
  const start = new Date(from);
  start.setHours(0, 0, 0, 0);
  for (let d = new Date(start); d.getTime() <= to; d.setDate(d.getDate() + 1)) {
    const key = dateKey(d);
    const wd = weekdayIndex(d);
    if (r.training) {
      const t = train.find((x) => x.weekday === wd);
      if (t) {
        const n = t.day?.exercises.length;
        out.push({
          id: `training-${key}`,
          kind: "training",
          at: atTime(d, r.trainingTime),
          title: t.day ? `Training vandaag: ${t.day.name}` : "Vandaag is een trainingsdag",
          body: n ? `${n} oefeningen staan klaar. Tik om te starten.` : "Tik om een training te kiezen.",
          url: "/",
        });
      }
    }
    if (r.sleep)
      out.push({
        id: `sleep-${key}`,
        kind: "sleep",
        at: atTime(d, r.sleepTime),
        title: "Tijd om te gaan slapen",
        body: "Start je slaaptimer met 'Ik ga slapen'.",
        url: "/voortgang?tab=herstel",
      });
    if (r.wake)
      out.push({
        id: `wake-${key}`,
        kind: "wake",
        at: atTime(d, r.wakeTime),
        title: "Goedemorgen",
        body: "Je slaaptimer loopt nog. Tik op 'Ik ben wakker' en vul je check-in in.",
        url: "/voortgang?tab=herstel",
      });
  }
  return out.filter((x) => x.at >= from && x.at <= to).sort((a, b) => a.at - b.at);
}

/** Is de herinnering op het moment van tonen nog zinvol? */
export function stillRelevant(ctx: Ctx, rem: Reminder): boolean {
  if (rem.kind === "training") return !ctx.history.some((l) => dateKey(l.startedAt) === dateKey(rem.at));
  if (rem.kind === "sleep") return !ctx.sleepStart;
  return !!ctx.sleepStart; // wake: alleen als de timer nog loopt
}
