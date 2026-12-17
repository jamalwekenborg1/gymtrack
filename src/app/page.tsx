"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Play, Check, User, ChevronRight, Clock, ListChecks } from "lucide-react";
import { useStore } from "@/lib/store";
import { useStartWorkout } from "@/hooks/useStartWorkout";
import Loading from "@/components/Loading";
import WorkoutImage from "@/components/WorkoutImage";
import { WEEKDAYS, WEEKDAYS_SHORT, weekdayIndex, sameDay, startOfWeek, formatDate } from "@/lib/utils";
import { workoutsThisWeek } from "@/lib/stats";
import type { ProgramDay } from "@/lib/types";

function estMinutes(d: ProgramDay) {
  const sec = d.exercises.reduce((a, e) => a + e.sets * (45 + e.rest), 0) + 300;
  return Math.max(10, Math.round(sec / 60 / 5) * 5);
}

function greeting() {
  const h = new Date().getHours();
  if (h < 6) return "Goedenacht";
  if (h < 12) return "Goedemorgen";
  if (h < 18) return "Goedemiddag";
  return "Goedenavond";
}

export default function Dashboard() {
  const { state, hydrated, getProgram } = useStore();
  const { startDay } = useStartWorkout();
  const today = weekdayIndex();
  const weekCount = useMemo(() => workoutsThisWeek(state.history).length, [state.history]);

  if (!hydrated) return <Loading />;

  const { profile, plan, history } = state;
  const activeProgram = getProgram(state.activeProgramId);
  const ws = startOfWeek();
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(ws);
    date.setDate(ws.getDate() + i);
    const slot = plan[i];
    const prog = slot ? getProgram(slot.programId) : undefined;
    const day = prog?.days.find((d) => d.id === slot?.dayId);
    const done = history.some((l) => sameDay(l.startedAt, date));
    return { i, date, slot, prog, day, done };
  });
  const t = days[today];
  const upcoming = [...days.slice(today + 1), ...days.slice(0, today)].filter((d) => d.day && d.prog);
  const target = profile.weeklyTarget || 3;

  return (
    <main className="safe-top px-4 pt-5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm capitalize text-muted">{formatDate(Date.now(), { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1 className="truncate text-2xl font-bold">
            {greeting()}
            {profile.name ? `, ${profile.name}` : ""}
          </h1>
        </div>
        <Link href="/profiel" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-surface-2 text-lg font-bold text-lime" aria-label="Profiel">
          {profile.name ? profile.name[0].toUpperCase() : <User className="h-5 w-5" />}
        </Link>
      </div>

      {/* Vandaag */}
      <section className="mt-5">
        {state.activeWorkout ? (
          <div className="overflow-hidden rounded-3xl border border-lime/50 bg-surface">
            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-lime">Training bezig</p>
              <h2 className="mt-1 text-2xl font-bold">{state.activeWorkout.name}</h2>
              <Link href="/training" className="btn-primary mt-4 w-full py-3.5">
                <Play className="h-4 w-4 fill-current" /> Hervat training
              </Link>
            </div>
          </div>
        ) : t.day && t.prog ? (
          <div className="overflow-hidden rounded-3xl border border-line bg-surface">
            <WorkoutImage program={t.prog} days={[t.day]} className="h-44 w-full" />
            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-lime">
                Vandaag{t.done ? " · voltooid" : ""}
              </p>
              <h2 className="mt-1 text-2xl font-bold leading-tight">{t.day.name}</h2>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                <span className="flex items-center gap-1">
                  <ListChecks className="h-4 w-4" /> {t.day.exercises.length} oefeningen
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" /> ±{estMinutes(t.day)} min
                </span>
              </div>
              <button onClick={() => startDay(t.slot!.programId, t.slot!.dayId)} className="btn-primary mt-4 w-full py-3.5">
                <Play className="h-4 w-4 fill-current" /> {t.done ? "Nog een keer" : "Start training"}
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-line bg-surface p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Vandaag</p>
            <h2 className="mt-1 text-2xl font-bold">{activeProgram ? "Rustdag" : "Geen training gepland"}</h2>
            <p className="mt-1 text-sm text-muted">
              {activeProgram
                ? upcoming[0]
                  ? `Volgende: ${upcoming[0].day!.name} op ${WEEKDAYS[upcoming[0].i].toLowerCase()}.`
                  : "Herstel hoort bij je training."
                : "Kies een workout of activeer een programma om je week te plannen."}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Link href="/schemas" className="btn-primary text-sm">
                Kies training
              </Link>
              <Link href="/training" className="btn-ghost text-sm">
                Vrije training
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Deze week */}
      <section className="mt-6">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Deze week</h2>
          <span className="text-sm">
            <b className="text-lime">{weekCount}</b>
            <span className="text-muted"> / {target} trainingen</span>
          </span>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {days.map((d) => (
            <div key={d.i} className={`flex flex-col items-center gap-1.5 rounded-2xl py-2 ${d.i === today ? "bg-surface-2" : ""}`}>
              <span className={`text-[11px] ${d.i === today ? "font-semibold text-white" : "text-muted"}`}>{WEEKDAYS_SHORT[d.i]}</span>
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold ${
                  d.done ? "bg-lime text-black" : d.day ? "border-2 border-lime/60 text-soft" : "bg-surface-3 text-muted"
                }`}
                aria-label={d.done ? "Getraind" : d.day ? `Gepland: ${d.day.name}` : "Rust"}
              >
                {d.done ? <Check className="h-4 w-4" strokeWidth={3} /> : d.date.getDate()}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Gepland */}
      {upcoming.length > 0 && (
        <section className="mt-6">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Gepland</h2>
            <Link href="/planning" className="text-sm font-semibold text-lime">
              Planning
            </Link>
          </div>
          <ul className="space-y-2">
            {upcoming.map((d) => (
              <li key={d.i} className="card flex items-center gap-3 p-3">
                <div className="w-10 text-center">
                  <div className="text-[11px] font-semibold uppercase text-muted">{WEEKDAYS_SHORT[d.i]}</div>
                  <div className="text-lg font-bold">{d.date.getDate()}</div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{d.day!.name}</div>
                  <div className="truncate text-xs text-muted">
                    {d.day!.exercises.length} oefeningen · ±{estMinutes(d.day!)} min
                  </div>
                </div>
                {d.done ? (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lime text-black" aria-label="Voltooid">
                    <Check className="h-4 w-4" strokeWidth={3} />
                  </span>
                ) : (
                  <button
                    onClick={() => startDay(d.slot!.programId, d.slot!.dayId)}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-3 text-lime active:scale-95"
                    aria-label={`Start ${d.day!.name}`}
                  >
                    <Play className="h-4 w-4 fill-current" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {!activeProgram && !plan.some(Boolean) && (
        <Link href="/schemas?tab=programmas" className="card mt-6 flex items-center gap-3 p-4">
          <div className="flex-1">
            <div className="font-semibold">Plan je week</div>
            <div className="text-sm text-muted">Programma&apos;s voor 2 t/m 5 trainingsdagen per week.</div>
          </div>
          <ChevronRight className="h-5 w-5 text-muted" />
        </Link>
      )}
    </main>
  );
}
