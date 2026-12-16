"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  Play,
  CalendarDays,
  Flame,
  Trophy,
  Dumbbell,
  ChevronRight,
  Zap,
  Library,
  Check,
  Moon,
  User,
  Timer,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useStartWorkout } from "@/hooks/useStartWorkout";
import Loading from "@/components/Loading";
import { WEEKDAYS, WEEKDAYS_SHORT, weekdayIndex, sameDay, startOfWeek, formatNumber, formatDate } from "@/lib/utils";
import { personalRecords, weekStreak, workoutsThisWeek, logVolume } from "@/lib/stats";
import { getExercise } from "@/lib/exercises";
import type { ProgramDay } from "@/lib/types";

function estMinutes(d: ProgramDay) {
  return Math.round(d.exercises.reduce((a, e) => a + e.sets * (40 + e.rest), 0) / 60);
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

  const data = useMemo(() => {
    const week = workoutsThisWeek(state.history);
    const prs = personalRecords(state.history);
    const recentPRs = [...prs.values()]
      .filter((p) => p.bestE1rm || p.bestTime)
      .sort((a, b) => (b.bestE1rm?.date ?? b.bestTime?.date ?? 0) - (a.bestE1rm?.date ?? a.bestTime?.date ?? 0))
      .slice(0, 3);
    return {
      week,
      streak: weekStreak(state.history),
      volume: week.reduce((a, l) => a + logVolume(l), 0),
      recentPRs,
      prCount: prs.size,
    };
  }, [state.history]);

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
  const todayInfo = days[today];
  const doneToday = todayInfo.done;
  const nextPlanned = days.slice(today + 1).find((d) => d.day) ?? days.slice(0, today).find((d) => d.day);
  const target = profile.weeklyTarget || 3;
  const doneCount = data.week.length;
  const pct = Math.min(1, doneCount / target);
  const R = 34;
  const C = 2 * Math.PI * R;

  return (
    <main className="safe-top px-4 pt-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted">{formatDate(Date.now(), { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1 className="font-display text-[34px] font-bold uppercase italic leading-none tracking-wide">
            {greeting()}, <span className="text-lime">{profile.name || "atleet"}</span>
          </h1>
        </div>
        <Link href="/profiel" className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface-2 text-lg font-bold text-lime" aria-label="Profiel">
          {profile.name ? profile.name[0].toUpperCase() : <User className="h-5 w-5" />}
        </Link>
      </div>

      {/* Vandaag */}
      <section className="mt-5">
        {state.activeWorkout ? (
          <div className="card glow-lime relative overflow-hidden p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-lime">Training bezig</p>
            <h2 className="mt-1 font-display text-3xl font-bold uppercase italic">{state.activeWorkout.name}</h2>
            <Link href="/training" className="btn-primary mt-4 w-full">
              <Play className="h-4 w-4 fill-current" /> Hervat training
            </Link>
          </div>
        ) : todayInfo.day && todayInfo.prog ? (
          <div className="relative overflow-hidden rounded-[1.25rem] border border-lime/30 bg-[radial-gradient(120%_120%_at_100%_0%,rgba(200,255,46,0.22),transparent_55%),#131316] p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-widest text-lime">Vandaag gepland</p>
              {doneToday && (
                <span className="flex items-center gap-1 rounded-full bg-lime/15 px-2 py-0.5 text-xs font-bold text-lime">
                  <Check className="h-3 w-3" /> Voltooid
                </span>
              )}
            </div>
            <h2 className="mt-1 font-display text-[34px] font-bold uppercase italic leading-none">{todayInfo.day.name}</h2>
            <p className="mt-1 text-sm text-soft">{todayInfo.prog.name}</p>
            <div className="mt-3 flex gap-4 text-sm text-muted">
              <span className="flex items-center gap-1">
                <Dumbbell className="h-4 w-4" /> {todayInfo.day.exercises.length} oefeningen
              </span>
              <span className="flex items-center gap-1">
                <Timer className="h-4 w-4" /> ±{estMinutes(todayInfo.day)} min
              </span>
            </div>
            <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto">
              {todayInfo.day.exercises.slice(0, 6).map((e) => (
                <span key={e.exerciseId} className="whitespace-nowrap rounded-full bg-surface-3 px-2.5 py-1 text-[11px] text-soft">
                  {getExercise(e.exerciseId)?.name}
                </span>
              ))}
            </div>
            <button onClick={() => startDay(todayInfo.slot!.programId, todayInfo.slot!.dayId)} className="btn-primary mt-4 w-full">
              <Play className="h-4 w-4 fill-current" /> {doneToday ? "Nog een keer trainen" : "Start training"}
            </button>
          </div>
        ) : (
          <div className="card p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-3 text-soft">
                <Moon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted">Vandaag</p>
                <h2 className="font-display text-2xl font-bold uppercase italic">{activeProgram ? "Rustdag" : "Geen schema actief"}</h2>
              </div>
            </div>
            <p className="mt-3 text-sm text-soft">
              {activeProgram
                ? nextPlanned
                  ? `Volgende training: ${nextPlanned.day!.name} op ${WEEKDAYS[nextPlanned.i].toLowerCase()}.`
                  : "Herstel is ook training. Geniet van je rustdag."
                : "Kies een trainingsprogramma en plan je trainingen in je week."}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Link href={activeProgram ? "/planning" : "/schemas"} className="btn-ghost text-sm">
                <CalendarDays className="h-4 w-4" /> {activeProgram ? "Planning" : "Kies schema"}
              </Link>
              <Link href="/training" className="btn-primary text-sm">
                <Play className="h-4 w-4 fill-current" /> Toch trainen
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Weekoverzicht */}
      <section className="card mt-4 p-4">
        <div className="flex items-center gap-4">
          <div className="relative h-20 w-20 shrink-0">
            <svg viewBox="0 0 80 80" className="h-20 w-20 -rotate-90">
              <circle cx="40" cy="40" r={R} stroke="#25252a" strokeWidth="8" fill="none" />
              <circle
                cx="40"
                cy="40"
                r={R}
                stroke="#c8ff2e"
                strokeWidth="8"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - pct)}
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-2xl font-bold leading-none">
                {doneCount}/{target}
              </span>
              <span className="text-[9px] uppercase tracking-wider text-muted">deze week</span>
            </div>
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Weekdoel</h3>
              <Link href="/planning" className="text-xs font-semibold text-lime">
                Planning
              </Link>
            </div>
            <div className="mt-2 grid grid-cols-7 gap-1">
              {days.map((d) => (
                <div key={d.i} className="flex flex-col items-center gap-1">
                  <span className={`text-[10px] ${d.i === today ? "font-bold text-lime" : "text-muted"}`}>{WEEKDAYS_SHORT[d.i]}</span>
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] ${
                      d.done ? "bg-lime text-black" : d.day ? "border-2 border-lime/50" : "bg-surface-3"
                    } ${d.i === today && !d.done ? "ring-2 ring-lime/40 ring-offset-2 ring-offset-surface" : ""}`}
                  >
                    {d.done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mt-4 grid grid-cols-3 gap-2">
        <Stat icon={<Dumbbell className="h-4 w-4" />} value={String(history.length)} label="Trainingen" />
        <Stat icon={<Flame className="h-4 w-4" />} value={`${data.streak}`} label="Weken streak" />
        <Stat icon={<Zap className="h-4 w-4" />} value={data.volume >= 100000 ? `${Math.round(data.volume / 1000)}k` : formatNumber(data.volume, 0)} label="Kg volume deze week" />
      </section>

      {/* Geplande trainingen */}
      <section className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold uppercase italic tracking-wide">Geplande trainingen</h2>
          <Link href="/planning" className="text-sm font-semibold text-lime">
            Bewerken
          </Link>
        </div>
        {activeProgram || plan.some(Boolean) ? (
          <ul className="space-y-2">
            {[...days.slice(today), ...days.slice(0, today)].map((d) => (
              <li key={d.i} className={`flex items-center gap-3 rounded-2xl border p-3 ${d.i === today ? "border-lime/40 bg-lime/5" : "border-line bg-surface"}`}>
                <div className="w-11 text-center">
                  <div className={`text-[11px] font-bold uppercase ${d.i === today ? "text-lime" : "text-muted"}`}>{WEEKDAYS_SHORT[d.i]}</div>
                  <div className="font-display text-xl font-bold">{d.date.getDate()}</div>
                </div>
                <div className="min-w-0 flex-1">
                  {d.day ? (
                    <>
                      <div className="truncate font-semibold">{d.day.name}</div>
                      <div className="truncate text-xs text-muted">
                        {d.prog?.name} · {d.day.exercises.length} oef. · ±{estMinutes(d.day)} min
                      </div>
                    </>
                  ) : (
                    <div className="text-sm text-muted">Rustdag</div>
                  )}
                </div>
                {d.done ? (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lime text-black">
                    <Check className="h-4 w-4" strokeWidth={3} />
                  </span>
                ) : d.day ? (
                  <button
                    onClick={() => startDay(d.slot!.programId, d.slot!.dayId)}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-3 text-lime active:scale-95"
                    aria-label={`Start ${d.day.name}`}
                  >
                    <Play className="h-4 w-4 fill-current" />
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <Link href="/schemas" className="card flex items-center gap-3 p-4">
            <CalendarDays className="h-6 w-6 text-lime" />
            <div className="flex-1">
              <div className="font-semibold">Nog niets gepland</div>
              <div className="text-sm text-muted">Activeer een schema om je week automatisch in te plannen.</div>
            </div>
            <ChevronRight className="h-5 w-5 text-muted" />
          </Link>
        )}
      </section>

      {/* Snelle links */}
      <section className="mt-6 grid grid-cols-2 gap-2">
        <Link href="/schemas?filter=voetbal" className="relative overflow-hidden rounded-2xl border border-line bg-[linear-gradient(135deg,#1d2a07,#131316_60%)] p-4">
          <Zap className="h-6 w-6 text-lime" />
          <div className="mt-6 font-display text-lg font-bold uppercase italic leading-tight">Voetbal performance</div>
          <div className="text-xs text-muted">Explosiviteit · snelheid · conditie</div>
        </Link>
        <Link href="/bibliotheek" className="relative overflow-hidden rounded-2xl border border-line bg-surface p-4">
          <Library className="h-6 w-6 text-lime" />
          <div className="mt-6 font-display text-lg font-bold uppercase italic leading-tight">Oefeningen</div>
          <div className="text-xs text-muted">Techniek & uitleg</div>
        </Link>
      </section>

      {/* Recente PR's */}
      {data.recentPRs.length > 0 && (
        <section className="mt-6">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold uppercase italic tracking-wide">Records</h2>
            <Link href="/voortgang?tab=records" className="text-sm font-semibold text-lime">
              Alle {data.prCount}
            </Link>
          </div>
          <ul className="space-y-2">
            {data.recentPRs.map((p) => {
              const ex = getExercise(p.exerciseId);
              return (
                <li key={p.exerciseId}>
                  <Link href={`/voortgang?tab=grafiek&ex=${p.exerciseId}`} className="card flex items-center gap-3 p-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime/15 text-lime">
                      <Trophy className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold">{ex?.name}</div>
                      <div className="text-xs text-muted">
                        {p.bestTime
                          ? `Beste tijd ${formatNumber(p.bestTime.seconds, 2)} s`
                          : p.maxWeight
                          ? `${formatNumber(p.maxWeight.weight)} kg × ${p.maxWeight.reps} · e1RM ${Math.round(p.bestE1rm!.value)} kg`
                          : `${p.maxReps?.reps} herhalingen`}
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </main>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="card p-3">
      <div className="text-lime">{icon}</div>
      <div className="mt-2 font-display text-2xl font-bold leading-none">{value}</div>
      <div className="mt-1 text-[11px] text-muted">{label}</div>
    </div>
  );
}
