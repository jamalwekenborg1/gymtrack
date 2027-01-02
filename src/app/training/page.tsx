"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Play,
  Plus,
  Check,
  Timer,
  Trash2,
  ArrowUp,
  ArrowDown,
  Trophy,
  Flag,
  X,
  Minus,
  Dumbbell,
  Clock,
  ClipboardList,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ListOrdered,
  ArrowLeftRight,
  MoreHorizontal,
  Info,
  History,
  TrendingUp,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useStartWorkout } from "@/hooks/useStartWorkout";
import Loading from "@/components/Loading";
import Sheet from "@/components/Sheet";
import ExercisePicker from "@/components/ExercisePicker";
import ExerciseImage from "@/components/ExerciseImage";
import ExercisePhoto from "@/components/ExercisePhoto";
import { getExercise } from "@/lib/exercises";
import { detectPRs, lastSetsFor, lastSessionFor, logVolume, logSetCount, type NewPR } from "@/lib/stats";
import { formatDuration, formatNumber, parseNum, uid, weekdayIndex, formatClock, formatDate } from "@/lib/utils";
import type { WorkoutExercise, WorkoutLog } from "@/lib/types";

const REST_PRESETS = [30, 45, 60, 90, 120, 150, 180, 240];

export default function TrainingPage() {
  const { state, hydrated } = useStore();
  const [summary, setSummary] = useState<{ log: WorkoutLog; prs: NewPR[] } | null>(null);

  if (!hydrated) return <Loading />;
  if (summary) return <Summary log={summary.log} prs={summary.prs} onClose={() => setSummary(null)} />;
  if (!state.activeWorkout) return <StartScreen />;
  return <ActiveWorkoutView onFinished={(log, prs) => setSummary({ log, prs })} />;
}

/* ───────────────────────── Startscherm ───────────────────────── */

function StartScreen() {
  const { state, getProgram } = useStore();
  const { start, startDay } = useStartWorkout();
  const [restOpen, setRestOpen] = useState(false);
  const today = state.plan[weekdayIndex()];
  const todayProg = today ? getProgram(today.programId) : undefined;
  const todayDay = todayProg?.days.find((d) => d.id === today?.dayId);
  const active = getProgram(state.activeProgramId);

  return (
    <main className="safe-top px-4 pt-5">
      <h1 className="font-display text-[32px] font-bold uppercase italic leading-none tracking-wide">Training starten</h1>

      {todayDay && todayProg && (
        <button
          onClick={() => startDay(todayProg.id, todayDay.id)}
          className="mt-5 flex w-full items-center gap-4 rounded-[1.25rem] border border-lime/40 bg-[radial-gradient(120%_120%_at_100%_0%,rgba(200,255,46,0.22),transparent_55%),#131316] p-5 text-left active:scale-[0.99]"
        >
          <div className="flex-1">
            <div className="text-xs font-bold uppercase tracking-widest text-lime">Vandaag gepland</div>
            <div className="mt-1 font-display text-3xl font-bold uppercase italic leading-none">{todayDay.name}</div>
            <div className="mt-1 text-sm text-muted">
              {todayProg.name} · {todayDay.exercises.length} oefeningen
            </div>
          </div>
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-lime text-black">
            <Play className="h-6 w-6 translate-x-0.5 fill-current" />
          </span>
        </button>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button className="card flex flex-col items-start gap-6 p-4 text-left active:scale-[0.98]" onClick={() => start({ name: "Vrije training", exercises: [] })}>
          <Dumbbell className="h-6 w-6 text-lime" />
          <span>
            <span className="block font-semibold">Vrije training</span>
            <span className="block text-xs text-muted">Kies zelf oefeningen</span>
          </span>
        </button>
        <button className="card flex flex-col items-start gap-6 p-4 text-left active:scale-[0.98]" onClick={() => setRestOpen(true)}>
          <Timer className="h-6 w-6 text-lime" />
          <span>
            <span className="block font-semibold">Rusttimer</span>
            <span className="block text-xs text-muted">Losse timer starten</span>
          </span>
        </button>
      </div>

      {active && (
        <section className="mt-6">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">{active.name}</h2>
            <Link href={`/schemas/bekijk?id=${active.id}`} className="text-sm font-semibold text-lime">
              Bekijk
            </Link>
          </div>
          <ul className="space-y-2">
            {active.days.map((d) => (
              <li key={d.id}>
                <button onClick={() => startDay(active.id, d.id)} className="card flex w-full items-center gap-3 p-3 text-left active:scale-[0.99]">
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">{d.name}</div>
                    <div className="truncate text-xs text-muted">{d.exercises.map((e) => getExercise(e.exerciseId)?.name).join(" · ")}</div>
                  </div>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-3 text-lime">
                    <Play className="h-4 w-4 fill-current" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Link href="/schemas" className="card mt-6 flex items-center gap-3 p-4">
        <ClipboardList className="h-6 w-6 text-lime" />
        <div className="flex-1 font-semibold">Kies een workout of programma</div>
        <ChevronRight className="h-5 w-5 text-muted" />
      </Link>

      <RestSheet open={restOpen} onClose={() => setRestOpen(false)} />
    </main>
  );
}

function RestSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, startRest, updateProfile } = useStore();
  const [custom, setCustom] = useState(state.profile.defaultRest);
  return (
    <Sheet open={open} onClose={onClose} title="Rusttimer">
      <div className="grid grid-cols-4 gap-2">
        {REST_PRESETS.map((s) => (
          <button
            key={s}
            className="rounded-xl border border-line bg-surface-2 py-3 font-display text-xl font-bold active:scale-95"
            onClick={() => {
              startRest(s);
              onClose();
            }}
          >
            {formatClock(s)}
          </button>
        ))}
      </div>
      <div className="mt-5 rounded-2xl border border-line bg-surface-2 p-4">
        <div className="text-xs font-semibold text-muted">Eigen tijd</div>
        <div className="mt-2 flex items-center justify-between">
          <button className="rounded-xl bg-surface-3 p-3" onClick={() => setCustom((c) => Math.max(5, c - 15))} aria-label="Minder">
            <Minus className="h-5 w-5" />
          </button>
          <span className="font-display text-4xl font-bold tabular-nums">{formatClock(custom)}</span>
          <button className="rounded-xl bg-surface-3 p-3" onClick={() => setCustom((c) => Math.min(900, c + 15))} aria-label="Meer">
            <Plus className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            className="btn-ghost text-sm"
            onClick={() => {
              updateProfile({ defaultRest: custom });
            }}
          >
            {state.profile.defaultRest === custom ? "✓ Standaard" : "Als standaard"}
          </button>
          <button
            className="btn-primary text-sm"
            onClick={() => {
              startRest(custom);
              onClose();
            }}
          >
            <Play className="h-4 w-4 fill-current" /> Start
          </button>
        </div>
      </div>
    </Sheet>
  );
}

/* ───────────────────────── Actieve training ───────────────────────── */

function firstNumber(s?: string): number | null {
  const m = s?.match(/\d+([.,]\d+)?/);
  return m ? Number(m[0].replace(",", ".")) : null;
}

function Elapsed({ since }: { since: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return <span className="tabular-nums">{formatDuration((now - since) / 1000)}</span>;
}

function newSets(exerciseId: string, history: WorkoutLog[], count: number) {
  const last = lastSetsFor(history, exerciseId);
  return Array.from({ length: Math.max(count, 1) }, (_, i) => {
    const p = last?.[Math.min(i, (last?.length ?? 1) - 1)];
    return { id: uid(), weight: p && p.weight > 0 ? p.weight : null, reps: p?.reps ?? null, done: false };
  });
}

function ActiveWorkoutView({ onFinished }: { onFinished: (log: WorkoutLog, prs: NewPR[]) => void }) {
  const { state, updateWorkout, finishWorkout, discardWorkout, startRest } = useStore();
  const router = useRouter();
  const w = state.activeWorkout!;
  const [pickerOpen, setPickerOpen] = useState(false);
  const [replaceOpen, setReplaceOpen] = useState(false);
  const [restOpen, setRestOpen] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [techOpen, setTechOpen] = useState(false);
  const [invalid, setInvalid] = useState<string | null>(null);

  const count = w.exercises.length;
  const idx = Math.max(0, Math.min(w.current ?? 0, count - 1));
  const we = w.exercises[idx];
  const ex = we ? getExercise(we.exerciseId) : undefined;

  const last = useMemo(() => (we ? lastSessionFor(state.history, we.exerciseId) : null), [we, state.history]);
  const prev = last?.sets ?? null;
  const decision = we ? state.overload[we.exerciseId] : undefined;
  const accepted = decision && decision.status === "accepted" && last && decision.basedOn === last.date ? decision : null;

  const total = w.exercises.reduce((a, e) => a + e.sets.length, 0);
  const done = w.exercises.reduce((a, e) => a + e.sets.filter((s) => s.done).length, 0);

  const goTo = (i: number) => {
    updateWorkout((x) => ({ ...x, current: Math.max(0, Math.min(i, x.exercises.length - 1)) }));
    window.scrollTo({ top: 0 });
  };

  const updateExercise = (exId: string, fn: (e: WorkoutExercise) => WorkoutExercise) =>
    updateWorkout((x) => ({ ...x, exercises: x.exercises.map((e) => (e.id === exId ? fn(e) : e)) }));

  const toggleSet = (setIdx: number) => {
    if (!we) return;
    const s = we.sets[setIdx];
    if (s.done) {
      updateExercise(we.id, (e) => ({ ...e, sets: e.sets.map((x, i) => (i === setIdx ? { ...x, done: false } : x)) }));
      return;
    }
    const p = prev?.[setIdx];
    const before = we.sets[setIdx - 1];
    const reps = s.reps ?? before?.reps ?? p?.reps ?? firstNumber(we.targetReps);
    const weight = ex?.tracking === "time" ? 0 : s.weight ?? before?.weight ?? (p && p.weight > 0 ? p.weight : null);
    if (!reps || reps <= 0 || (ex?.tracking === "weight" && (weight === null || weight < 0))) {
      setInvalid(s.id);
      setTimeout(() => setInvalid(null), 1200);
      return;
    }
    updateExercise(we.id, (e) => ({
      ...e,
      sets: e.sets.map((x, i) => (i === setIdx ? { ...x, reps, weight: weight ?? null, done: true } : x)),
    }));
    if (navigator.vibrate && state.profile.vibration) navigator.vibrate(30);
    const isLastSet = we.sets.every((x, i) => i === setIdx || x.done);
    // Automatische rusttimer; na de laatste set van de laatste oefening is rust niet nodig
    if (!(isLastSet && idx === count - 1)) startRest(we.rest || state.profile.defaultRest, ex?.name);
  };

  const finish = () => {
    if (done === 0) {
      if (window.confirm("Je hebt nog geen sets afgevinkt. Training verwijderen zonder op te slaan?")) {
        discardWorkout();
        router.push("/");
      }
      return;
    }
    const open = total - done;
    if (open > 0 && !window.confirm(`Er ${open === 1 ? "staat nog 1 set" : `staan nog ${open} sets`} open. Training afronden? Alleen afgevinkte sets worden opgeslagen.`)) return;
    const previous = state.history;
    const log = finishWorkout();
    if (log) onFinished(log, detectPRs(previous, log));
  };

  const cancel = () => {
    if (window.confirm("Training annuleren? Je ingevoerde sets gaan verloren.")) {
      discardWorkout();
      router.push("/");
    }
  };

  const move = (from: number, to: number) =>
    updateWorkout((x) => {
      if (to < 0 || to >= x.exercises.length) return x;
      const arr = [...x.exercises];
      [arr[from], arr[to]] = [arr[to], arr[from]];
      const cur = x.current ?? 0;
      return { ...x, exercises: arr, current: cur === from ? to : cur === to ? from : cur };
    });

  const remove = (i: number) =>
    updateWorkout((x) => {
      const arr = x.exercises.filter((_, j) => j !== i);
      const cur = x.current ?? 0;
      return { ...x, exercises: arr, current: Math.max(0, Math.min(i < cur ? cur - 1 : cur, arr.length - 1)) };
    });

  const isTime = ex?.tracking === "time";
  const isReps = ex?.tracking === "reps";
  const allDone = !!we && we.sets.length > 0 && we.sets.every((s) => s.done);
  const isLast = idx === count - 1;
  const cols = isTime ? "grid-cols-[28px_1fr_52px]" : "grid-cols-[28px_1fr_1fr_52px]";
  const fmtSet = (s: { weight: number; reps: number }) =>
    isTime ? `${formatNumber(s.reps, 2)} s` : s.weight > 0 ? `${formatNumber(s.weight)} kg × ${s.reps}` : `${s.reps} reps`;

  return (
    // Extra ruimte onderaan zodat niets achter de rusttimer verdwijnt
    <main className={state.rest ? "pb-28" : undefined}>
      <header className="safe-top sticky top-0 z-20 bg-bg/90 px-4 pb-3 pt-3 backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <button onClick={() => router.push("/")} className="rounded-full bg-surface-2 p-2.5 text-soft" aria-label="Training minimaliseren">
            <ChevronDown className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1 text-center">
            <div className="truncate text-sm font-semibold">{w.name}</div>
            <div className="flex items-center justify-center gap-1 text-xs text-muted">
              <Clock className="h-3 w-3 text-lime" /> <Elapsed since={w.startedAt} /> · {done}/{total} sets
            </div>
          </div>
          <button onClick={() => setRestOpen(true)} className="rounded-full bg-surface-2 p-2.5 text-soft" aria-label="Rusttimer">
            <Timer className="h-5 w-5" />
          </button>
          <button onClick={() => setOverviewOpen(true)} className="rounded-full bg-surface-2 p-2.5 text-soft" aria-label="Overzicht oefeningen">
            <ListOrdered className="h-5 w-5" />
          </button>
        </div>
        {count > 0 && (
          <div className="mt-3 flex gap-1" aria-hidden>
            {w.exercises.map((e, i) => {
              const complete = e.sets.length > 0 && e.sets.every((s) => s.done);
              return (
                <button
                  key={e.id}
                  tabIndex={-1}
                  onClick={() => goTo(i)}
                  className={`h-1.5 flex-1 rounded-full transition ${i === idx ? "bg-white" : complete ? "bg-lime" : "bg-surface-3"}`}
                />
              );
            })}
          </div>
        )}
      </header>

      {!we || !ex ? (
        <div className="px-4 pt-6">
          <div className="card p-6 text-center">
            <Dumbbell className="mx-auto h-8 w-8 text-lime" />
            <p className="mt-2 font-semibold">Voeg je eerste oefening toe</p>
            <p className="text-sm text-muted">Kies uit kracht, mobiliteit en performance.</p>
            <button className="btn-primary mt-4" onClick={() => setPickerOpen(true)}>
              <Plus className="h-4 w-4" /> Oefening toevoegen
            </button>
          </div>
          <button className="mt-4 w-full py-3 text-sm font-semibold text-danger" onClick={cancel}>
            Training annuleren
          </button>
        </div>
      ) : (
        <div className="space-y-4 px-4 pt-1" key={we.id}>
          <button onClick={() => setTechOpen(true)} className="block w-full" aria-label={`Techniek van ${ex.name} bekijken`}>
            <ExerciseImage exercise={ex} variant="hero" className="h-36 w-full rounded-3xl border border-line" />
          </button>

          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted">
              Oefening {idx + 1} van {count}
            </div>
            <h1 className="mt-1 text-2xl font-bold leading-tight">{ex.name}</h1>
            <div className="mt-1 text-sm text-soft">
              {we.targetReps ? `${we.sets.length} × ${we.targetReps}` : `${we.sets.length} sets`} · rust {we.rest} s
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button className="btn-ghost !px-2 text-sm" onClick={() => setTechOpen(true)}>
              <Info className="h-4 w-4" /> Techniek
            </button>
            <button className="btn-ghost !px-2 text-sm" onClick={() => setReplaceOpen(true)}>
              <ArrowLeftRight className="h-4 w-4" /> Vervang
            </button>
            <button className="btn-ghost !px-2 text-sm" onClick={() => setMenuOpen(true)}>
              <MoreHorizontal className="h-4 w-4" /> Meer
            </button>
          </div>

          {accepted && (
            <div className="flex items-center gap-2 rounded-2xl border border-lime/40 bg-lime/10 p-3 text-sm" data-testid="accepted-target">
              <TrendingUp className="h-4 w-4 shrink-0 text-lime" />
              <span>
                Doel vandaag: <b>{accepted.weight > 0 ? `${formatNumber(accepted.weight)} kg × ${accepted.reps}` : `${accepted.reps} herhalingen`}</b>
              </span>
            </div>
          )}

          <section className="rounded-2xl border border-line bg-surface p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
              <History className="h-3.5 w-3.5" /> Vorige training
              {last && <span className="ml-auto normal-case tracking-normal">{formatDate(last.date, { day: "numeric", month: "short", year: "numeric" })}</span>}
            </div>
            {last ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {last.sets.map((s, i) => (
                  <span key={i} className="rounded-lg bg-surface-2 px-2 py-1 text-sm font-semibold">
                    {fmtSet(s)}
                    {typeof s.rir === "number" && <span className="font-normal text-muted"> · RIR {s.rir}</span>}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-1.5 text-sm text-muted">Eerste keer: nog geen eerdere resultaten.</p>
            )}
          </section>

          <section>
            <div className={`grid ${cols} gap-2 px-1 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted`}>
              <span className="text-center">Set</span>
              {!isTime && <span className="text-center">{isReps ? "Extra kg" : "Kg"}</span>}
              <span className="text-center">{isTime ? "Seconden" : "Reps"}</span>
              <span />
            </div>
            <ul className="space-y-2">
              {we.sets.map((s, si) => {
                const p = prev?.[si];
                const before = we.sets[si - 1];
                const phW = before?.weight ?? (p && p.weight > 0 ? p.weight : null);
                const phR = before?.reps ?? p?.reps ?? firstNumber(we.targetReps);
                return (
                  <li key={s.id} className={`rounded-2xl p-1 transition ${s.done ? "bg-lime/10" : ""} ${invalid === s.id ? "animate-pulse bg-danger/20" : ""}`}>
                  <div className={`grid ${cols} items-center gap-2`}>
                    <span className={`text-center font-bold ${s.done ? "text-lime" : "text-soft"}`}>{si + 1}</span>
                    {!isTime && (
                      <input
                        type="number"
                        inputMode="decimal"
                        step="0.5"
                        min="0"
                        className="h-12 w-full rounded-xl border border-line bg-surface-2 text-center text-lg font-semibold outline-none focus:border-lime"
                        placeholder={phW !== null ? String(phW) : isReps ? "0" : "kg"}
                        value={s.weight ?? ""}
                        aria-label={`Gewicht set ${si + 1}`}
                        onChange={(e) => updateExercise(we.id, (x) => ({ ...x, sets: x.sets.map((y) => (y.id === s.id ? { ...y, weight: parseNum(e.target.value) } : y)) }))}
                      />
                    )}
                    <input
                      type="number"
                      inputMode={isTime ? "decimal" : "numeric"}
                      step={isTime ? "0.01" : "1"}
                      min="0"
                      className="h-12 w-full rounded-xl border border-line bg-surface-2 text-center text-lg font-semibold outline-none focus:border-lime"
                      placeholder={phR !== null ? String(phR) : isTime ? "sec" : "reps"}
                      value={s.reps ?? ""}
                      aria-label={`${isTime ? "Tijd" : "Herhalingen"} set ${si + 1}`}
                      onChange={(e) => updateExercise(we.id, (x) => ({ ...x, sets: x.sets.map((y) => (y.id === s.id ? { ...y, reps: parseNum(e.target.value) } : y)) }))}
                    />
                    <button
                      onClick={() => toggleSet(si)}
                      className={`flex h-12 w-[52px] items-center justify-center rounded-xl transition active:scale-90 ${s.done ? "bg-lime text-black" : "bg-surface-3 text-muted"}`}
                      aria-label={s.done ? `Set ${si + 1} ongedaan maken` : `Set ${si + 1} afvinken`}
                      aria-pressed={s.done}
                    >
                      <Check className="h-6 w-6" strokeWidth={3} />
                    </button>
                  </div>
                  {s.done && !isTime && (
                    <div className="mt-1.5 flex items-center gap-1.5 pl-[36px] pr-1">
                      <span className="mr-1 text-[11px] font-semibold text-muted" title="Reps in reserve: hoeveel herhalingen je nog had kunnen doen">
                        RIR
                      </span>
                      {[0, 1, 2, 3, 4].map((r) => (
                        <button
                          key={r}
                          onClick={() => updateExercise(we.id, (x) => ({ ...x, sets: x.sets.map((y) => (y.id === s.id ? { ...y, rir: y.rir === r ? null : r } : y)) }))}
                          className={`h-8 flex-1 rounded-lg text-xs font-bold ${s.rir === r ? "bg-lime text-black" : "bg-surface-2 text-soft"}`}
                          aria-pressed={s.rir === r}
                          aria-label={`RIR ${r === 4 ? "4 of meer" : r} set ${si + 1}`}
                        >
                          {r === 4 ? "4+" : r}
                        </button>
                      ))}
                    </div>
                  )}
                  </li>
                );
              })}
            </ul>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                className="flex items-center justify-center gap-1 rounded-xl bg-surface-2 py-2.5 text-sm font-semibold text-soft disabled:opacity-40"
                disabled={we.sets.length <= 1}
                onClick={() => updateExercise(we.id, (x) => ({ ...x, sets: x.sets.slice(0, -1) }))}
              >
                <Minus className="h-4 w-4" /> Set
              </button>
              <button
                className="flex items-center justify-center gap-1 rounded-xl bg-surface-2 py-2.5 text-sm font-semibold text-lime"
                onClick={() =>
                  updateExercise(we.id, (x) => {
                    const l = x.sets[x.sets.length - 1];
                    return { ...x, sets: [...x.sets, { id: uid(), weight: l?.weight ?? null, reps: l?.reps ?? null, done: false }] };
                  })
                }
              >
                <Plus className="h-4 w-4" /> Set
              </button>
            </div>
          </section>

          {we.sets.some((s) => s.done) && <ExercisePhoto workoutId={w.id} exerciseId={ex.id} title={ex.name} />}

          {isLast && (
            <textarea
              className="input min-h-20 text-sm"
              placeholder="Notitie bij deze training (optioneel)"
              value={w.note ?? ""}
              onChange={(e) => updateWorkout((x) => ({ ...x, note: e.target.value }))}
            />
          )}
        </div>
      )}

      {we && ex && (
        <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 backdrop-blur-xl">
          <div className="mx-auto flex h-[68px] max-w-md items-center gap-2 px-4">
            <button className="btn-ghost h-12 !px-4" onClick={() => goTo(idx - 1)} disabled={idx === 0} aria-label="Vorige oefening">
              <ChevronLeft className="h-5 w-5" />
            </button>
            {isLast ? (
              <button className={`h-12 flex-1 ${allDone ? "btn-primary glow-lime" : "btn-primary"}`} onClick={finish}>
                <Flag className="h-5 w-5" /> Training afronden
              </button>
            ) : (
              <button className={`h-12 flex-1 ${allDone ? "btn-primary glow-lime" : "btn-ghost"}`} onClick={() => goTo(idx + 1)}>
                Volgende oefening <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Techniek */}
      {ex && (
        <Sheet open={techOpen} onClose={() => setTechOpen(false)} title="Techniek">
          <h3 className="mb-3 font-semibold">{ex.name}</h3>
          <ol className="space-y-3">
            {ex.technique.map((t, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lime/15 text-xs font-bold text-lime">{i + 1}</span>
                <span className="text-sm leading-relaxed text-soft">{t}</span>
              </li>
            ))}
          </ol>
          <Link href={`/bibliotheek/${ex.id}`} className="btn-ghost mt-5 w-full text-sm">
            Volledige uitleg en records
          </Link>
        </Sheet>
      )}

      {/* Meer-opties huidige oefening */}
      {we && ex && (
        <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title={ex.name}>
          <div className="space-y-4">
            <div>
              <div className="mb-2 text-xs font-semibold text-muted">Rusttijd na elke set</div>
              <div className="grid grid-cols-4 gap-2">
                {REST_PRESETS.map((r) => (
                  <button
                    key={r}
                    onClick={() => updateExercise(we.id, (x) => ({ ...x, rest: r }))}
                    className={`rounded-xl border py-2 text-sm font-bold ${we.rest === r ? "border-lime bg-lime text-black" : "border-line bg-surface-2"}`}
                  >
                    {formatClock(r)}
                  </button>
                ))}
              </div>
            </div>
            <button
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-danger/40 py-3 text-sm font-semibold text-danger"
              onClick={() => {
                if (we.sets.some((s) => s.done) && !window.confirm(`${ex.name} en de afgevinkte sets verwijderen?`)) return;
                remove(idx);
                setMenuOpen(false);
              }}
            >
              <Trash2 className="h-4 w-4" /> Oefening verwijderen
            </button>
          </div>
        </Sheet>
      )}

      {/* Overzicht */}
      <Sheet
        open={overviewOpen}
        onClose={() => setOverviewOpen(false)}
        title="Overzicht"
        footer={
          <div className="grid grid-cols-2 gap-2">
            <button className="btn-ghost text-sm text-danger" onClick={cancel}>
              Annuleren
            </button>
            <button
              className="btn-primary text-sm"
              onClick={() => {
                setOverviewOpen(false);
                finish();
              }}
            >
              <Flag className="h-4 w-4" /> Afronden
            </button>
          </div>
        }
      >
        <input
          className="input mb-3 text-sm"
          value={w.name}
          onChange={(e) => updateWorkout((x) => ({ ...x, name: e.target.value }))}
          aria-label="Naam training"
        />
        <ul className="space-y-2">
          {w.exercises.map((e, i) => {
            const x = getExercise(e.exerciseId);
            const d = e.sets.filter((s) => s.done).length;
            return (
              <li key={e.id} className={`flex items-center gap-2 rounded-2xl border p-2 ${i === idx ? "border-lime/60 bg-lime/5" : "border-line bg-surface-2"}`}>
                <button
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  onClick={() => {
                    goTo(i);
                    setOverviewOpen(false);
                  }}
                >
                  {x && <ExerciseImage exercise={x} className="h-11 w-11 shrink-0 rounded-lg" />}
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{x?.name ?? "Onbekende oefening"}</span>
                    <span className={`block text-xs ${d === e.sets.length && d > 0 ? "text-lime" : "text-muted"}`}>
                      {d}/{e.sets.length} sets
                    </span>
                  </span>
                </button>
                <button className="rounded-lg p-1.5 text-muted disabled:opacity-30" disabled={i === 0} onClick={() => move(i, i - 1)} aria-label="Omhoog">
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button className="rounded-lg p-1.5 text-muted disabled:opacity-30" disabled={i === count - 1} onClick={() => move(i, i + 1)} aria-label="Omlaag">
                  <ArrowDown className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
        <button
          className="btn-ghost mt-3 w-full text-sm"
          onClick={() => {
            setOverviewOpen(false);
            setPickerOpen(true);
          }}
        >
          <Plus className="h-4 w-4 text-lime" /> Oefening toevoegen
        </button>
      </Sheet>

      <ExercisePicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={(ids) =>
          updateWorkout((x) => ({
            ...x,
            current: x.exercises.length === 0 ? 0 : x.current,
            exercises: [
              ...x.exercises,
              ...ids.map((id) => ({ id: uid(), exerciseId: id, rest: getExercise(id)!.rest, sets: newSets(id, state.history, Math.max(3, lastSetsFor(state.history, id)?.length ?? 0)) })),
            ],
          }))
        }
      />
      <ExercisePicker
        open={replaceOpen}
        mode="single"
        replacing={we?.exerciseId}
        onClose={() => setReplaceOpen(false)}
        onPick={([id]) => {
          if (!we) return;
          if (we.sets.some((s) => s.done) && !window.confirm("De afgevinkte sets van deze oefening vervallen. Toch vervangen?")) return;
          const nx = getExercise(id)!;
          const sameTracking = ex?.tracking === nx.tracking;
          updateExercise(we.id, (x) => ({
            ...x,
            exerciseId: id,
            rest: nx.rest,
            targetReps: sameTracking ? x.targetReps : nx.tracking === "time" ? "30 s" : x.targetReps,
            sets: newSets(id, state.history, x.sets.length),
          }));
        }}
      />
      <RestSheet open={restOpen} onClose={() => setRestOpen(false)} />
    </main>
  );
}

/* ───────────────────────── Samenvatting ───────────────────────── */

function Summary({ log, prs, onClose }: { log: WorkoutLog; prs: NewPR[]; onClose: () => void }) {
  const router = useRouter();
  const vol = logVolume(log);
  return (
    <main className="safe-top px-4 pt-8 animate-fade-in">
      <div className="text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-lime text-black glow-lime animate-pop">
          <Check className="h-10 w-10" strokeWidth={3} />
        </div>
        <h1 className="mt-4 font-display text-4xl font-bold uppercase italic">Training voltooid!</h1>
        <p className="mt-1 text-muted">{log.name}</p>
      </div>
      <div className="mt-6 grid grid-cols-3 gap-2 text-center">
        <div className="card p-3">
          <div className="font-display text-2xl font-bold">{formatDuration((log.finishedAt - log.startedAt) / 1000)}</div>
          <div className="text-[11px] text-muted">Duur</div>
        </div>
        <div className="card p-3">
          <div className="font-display text-2xl font-bold">{logSetCount(log)}</div>
          <div className="text-[11px] text-muted">Sets</div>
        </div>
        <div className="card p-3">
          <div className="font-display text-2xl font-bold">{formatNumber(vol, 0)}</div>
          <div className="text-[11px] text-muted">Kg volume</div>
        </div>
      </div>

      {prs.length > 0 && (
        <section className="mt-5 rounded-2xl border border-lime/40 bg-lime/10 p-4">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold uppercase italic text-lime">
            <Trophy className="h-5 w-5" /> {prs.length} nieuw{prs.length > 1 ? "e" : ""} record{prs.length > 1 ? "s" : ""}!
          </h2>
          <ul className="mt-2 space-y-1.5">
            {prs.map((p) => (
              <li key={p.exerciseId} className="flex justify-between text-sm">
                <span>{getExercise(p.exerciseId)?.name}</span>
                <span className="font-bold text-lime">{p.label}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card mt-5 divide-y divide-line">
        {log.exercises.map((e) => {
          const ex = getExercise(e.exerciseId);
          return (
            <div key={e.exerciseId} className="flex items-center gap-3 p-3 text-sm">
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">{ex?.name}</div>
                <div className="text-xs text-muted">
                  {e.sets.length} sets · {ex?.tracking === "time" ? `${formatNumber(Math.max(...e.sets.map((s) => s.reps)), 2)}s` : `${Math.max(...e.sets.map((s) => s.weight))} kg`}
                </div>
              </div>
              <ExercisePhoto workoutId={log.id} exerciseId={e.exerciseId} title={ex?.name ?? "Oefening"} variant="inline" />
            </div>
          );
        })}
      </section>

      <div className="mt-6 grid grid-cols-2 gap-2">
        <button
          className="btn-ghost"
          onClick={() => {
            onClose();
            router.push("/voortgang?tab=historie");
          }}
        >
          Historie
        </button>
        <button
          className="btn-primary"
          onClick={() => {
            onClose();
            router.push("/");
          }}
        >
          <X className="h-4 w-4" /> Sluiten
        </button>
      </div>
    </main>
  );
}
