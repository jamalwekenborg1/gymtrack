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
  MoreVertical,
  ArrowUp,
  ArrowDown,
  Trophy,
  Flag,
  X,
  Minus,
  Dumbbell,
  Clock,
  ClipboardList,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useStartWorkout } from "@/hooks/useStartWorkout";
import Loading from "@/components/Loading";
import Sheet from "@/components/Sheet";
import ExercisePicker from "@/components/ExercisePicker";
import ExerciseImage from "@/components/ExerciseImage";
import { getExercise } from "@/lib/exercises";
import { detectPRs, lastSetsFor, logVolume, logSetCount, type NewPR } from "@/lib/stats";
import { formatDuration, formatNumber, parseNum, uid, weekdayIndex, formatClock } from "@/lib/utils";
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
      <h1 className="font-display text-[34px] font-bold uppercase italic leading-none tracking-wide">
        Klaar om te <span className="text-lime">trainen?</span>
      </h1>
      <p className="mt-1 text-sm text-muted">Start je geplande training, een programmadag of een vrije training.</p>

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
            <h2 className="font-display text-xl font-bold uppercase italic tracking-wide">{active.name}</h2>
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
        <div className="flex-1">
          <div className="font-semibold">{active ? "Ander schema kiezen" : "Kies een trainingsschema"}</div>
          <div className="text-xs text-muted">Beginner tot gevorderd · PPL · Upper/Lower · Full Body · Voetbal</div>
        </div>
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

function ActiveWorkoutView({ onFinished }: { onFinished: (log: WorkoutLog, prs: NewPR[]) => void }) {
  const { state, updateWorkout, finishWorkout, discardWorkout, startRest } = useStore();
  const router = useRouter();
  const w = state.activeWorkout!;
  const [now, setNow] = useState(() => Date.now());
  const [pickerOpen, setPickerOpen] = useState(false);
  const [restOpen, setRestOpen] = useState(false);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [invalid, setInvalid] = useState<string | null>(null);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const prevSets = useMemo(() => {
    const m: Record<string, ReturnType<typeof lastSetsFor>> = {};
    for (const e of w.exercises) m[e.exerciseId] = lastSetsFor(state.history, e.exerciseId);
    return m;
  }, [w.exercises, state.history]);

  const total = w.exercises.reduce((a, e) => a + e.sets.length, 0);
  const done = w.exercises.reduce((a, e) => a + e.sets.filter((s) => s.done).length, 0);

  const updateExercise = (exId: string, fn: (e: WorkoutExercise) => WorkoutExercise) =>
    updateWorkout((x) => ({ ...x, exercises: x.exercises.map((e) => (e.id === exId ? fn(e) : e)) }));

  const toggleSet = (we: WorkoutExercise, setIdx: number) => {
    const s = we.sets[setIdx];
    const ex = getExercise(we.exerciseId);
    if (s.done) {
      updateExercise(we.id, (e) => ({ ...e, sets: e.sets.map((x, i) => (i === setIdx ? { ...x, done: false } : x)) }));
      return;
    }
    const prev = prevSets[we.exerciseId]?.[setIdx];
    const before = we.sets[setIdx - 1];
    const reps = s.reps ?? before?.reps ?? prev?.reps ?? firstNumber(we.targetReps);
    const weight = ex?.tracking === "time" ? 0 : s.weight ?? before?.weight ?? (prev && prev.weight > 0 ? prev.weight : null);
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
    startRest(we.rest || state.profile.defaultRest, ex?.name);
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

  return (
    <main>
      <header className="safe-top sticky top-0 z-20 border-b border-line bg-bg/90 px-4 pb-3 pt-4 backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <input
              className="w-full truncate bg-transparent font-display text-[26px] font-bold uppercase italic leading-none tracking-wide outline-none"
              value={w.name}
              onChange={(e) => updateWorkout((x) => ({ ...x, name: e.target.value }))}
              aria-label="Naam training"
            />
            <div className="mt-1 flex items-center gap-3 text-xs text-muted">
              <span className="flex items-center gap-1 tabular-nums">
                <Clock className="h-3.5 w-3.5 text-lime" /> {formatDuration((now - w.startedAt) / 1000)}
              </span>
              <span>
                {done}/{total} sets
              </span>
            </div>
          </div>
          <button onClick={() => setRestOpen(true)} className="rounded-xl bg-surface-2 p-2.5 text-lime" aria-label="Rusttimer">
            <Timer className="h-5 w-5" />
          </button>
          <button onClick={finish} className="flex items-center gap-1 rounded-xl bg-lime px-3 py-2.5 text-sm font-bold text-black active:scale-95">
            <Flag className="h-4 w-4" /> Klaar
          </button>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-3">
          <div className="h-full rounded-full bg-lime transition-all" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
        </div>
      </header>

      <div className="space-y-4 px-4 pt-4">
        {w.exercises.length === 0 && (
          <div className="card p-6 text-center">
            <Dumbbell className="mx-auto h-8 w-8 text-lime" />
            <p className="mt-2 font-semibold">Voeg je eerste oefening toe</p>
            <p className="text-sm text-muted">Kies uit kracht- en voetbaloefeningen.</p>
          </div>
        )}

        {w.exercises.map((we, ei) => {
          const ex = getExercise(we.exerciseId);
          if (!ex) return null;
          const prev = prevSets[we.exerciseId];
          const isTime = ex.tracking === "time";
          const isReps = ex.tracking === "reps";
          return (
            <section key={we.id} className="card overflow-hidden">
              <div className="flex items-center gap-3 p-3">
                <Link href={`/bibliotheek/${ex.id}`}>
                  <ExerciseImage exercise={ex} className="h-12 w-12 shrink-0 rounded-xl" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/bibliotheek/${ex.id}`} className="block truncate font-semibold">
                    {ex.name}
                  </Link>
                  <div className="text-xs text-muted">
                    {we.targetReps ? `Doel ${we.sets.length} × ${we.targetReps} · ` : ""}rust {we.rest}s
                  </div>
                </div>
                <button className="rounded-lg p-2 text-muted" onClick={() => setMenuFor(we.id)} aria-label="Opties">
                  <MoreVertical className="h-5 w-5" />
                </button>
              </div>

              <div className="px-3 pb-3">
                <div className={`grid ${isTime ? "grid-cols-[28px_1fr_1fr_44px]" : "grid-cols-[28px_1fr_1fr_1fr_44px]"} gap-2 px-1 pb-1 text-[10px] font-bold uppercase tracking-wider text-muted`}>
                  <span>Set</span>
                  <span>Vorige</span>
                  {!isTime && <span className="text-center">{isReps ? "+kg" : "kg"}</span>}
                  <span className="text-center">{isTime ? "sec" : "reps"}</span>
                  <span />
                </div>
                <ul className="space-y-1.5">
                  {we.sets.map((s, si) => {
                    const p = prev?.[si];
                    const before = we.sets[si - 1];
                    const phW = before?.weight ?? (p && p.weight > 0 ? p.weight : null);
                    const phR = before?.reps ?? p?.reps ?? firstNumber(we.targetReps);
                    return (
                      <li
                        key={s.id}
                        className={`grid ${isTime ? "grid-cols-[28px_1fr_1fr_44px]" : "grid-cols-[28px_1fr_1fr_1fr_44px]"} items-center gap-2 rounded-xl px-1 py-1 transition ${
                          s.done ? "bg-lime/10" : ""
                        } ${invalid === s.id ? "animate-pulse bg-danger/20" : ""}`}
                      >
                        <span className={`text-center text-sm font-bold ${s.done ? "text-lime" : "text-soft"}`}>{si + 1}</span>
                        <span className="truncate text-xs text-muted">
                          {p ? (isTime ? `${formatNumber(p.reps, 2)}s` : p.weight > 0 ? `${formatNumber(p.weight)}×${p.reps}` : `${p.reps}`) : "–"}
                        </span>
                        {!isTime && (
                          <input
                            type="number"
                            inputMode="decimal"
                            step="0.5"
                            min="0"
                            className="h-10 w-full rounded-lg border border-line bg-surface-2 text-center font-semibold outline-none focus:border-lime"
                            placeholder={phW !== null ? String(phW) : isReps ? "0" : "kg"}
                            value={s.weight ?? ""}
                            aria-label={`Gewicht set ${si + 1}`}
                            onChange={(e) =>
                              updateExercise(we.id, (x) => ({ ...x, sets: x.sets.map((y) => (y.id === s.id ? { ...y, weight: parseNum(e.target.value) } : y)) }))
                            }
                          />
                        )}
                        <input
                          type="number"
                          inputMode={isTime ? "decimal" : "numeric"}
                          step={isTime ? "0.01" : "1"}
                          min="0"
                          className="h-10 w-full rounded-lg border border-line bg-surface-2 text-center font-semibold outline-none focus:border-lime"
                          placeholder={phR !== null ? String(phR) : isTime ? "sec" : "reps"}
                          value={s.reps ?? ""}
                          aria-label={`${isTime ? "Tijd" : "Herhalingen"} set ${si + 1}`}
                          onChange={(e) =>
                            updateExercise(we.id, (x) => ({ ...x, sets: x.sets.map((y) => (y.id === s.id ? { ...y, reps: parseNum(e.target.value) } : y)) }))
                          }
                        />
                        <button
                          onClick={() => toggleSet(we, si)}
                          className={`flex h-10 w-11 items-center justify-center rounded-lg transition active:scale-90 ${
                            s.done ? "bg-lime text-black" : "bg-surface-3 text-muted"
                          }`}
                          aria-label={s.done ? `Set ${si + 1} ongedaan maken` : `Set ${si + 1} afvinken`}
                          aria-pressed={s.done}
                        >
                          <Check className="h-5 w-5" strokeWidth={3} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    className="flex items-center justify-center gap-1 rounded-lg bg-surface-2 py-2 text-xs font-semibold text-soft disabled:opacity-40"
                    disabled={we.sets.length <= 1}
                    onClick={() => updateExercise(we.id, (x) => ({ ...x, sets: x.sets.slice(0, -1) }))}
                  >
                    <Minus className="h-3.5 w-3.5" /> Set
                  </button>
                  <button
                    className="flex items-center justify-center gap-1 rounded-lg bg-surface-2 py-2 text-xs font-semibold text-lime"
                    onClick={() =>
                      updateExercise(we.id, (x) => {
                        const last = x.sets[x.sets.length - 1];
                        return { ...x, sets: [...x.sets, { id: uid(), weight: last?.weight ?? null, reps: last?.reps ?? null, done: false }] };
                      })
                    }
                  >
                    <Plus className="h-3.5 w-3.5" /> Set
                  </button>
                </div>
              </div>

              <Sheet open={menuFor === we.id} onClose={() => setMenuFor(null)} title={ex.name}>
                <div className="space-y-4">
                  <div>
                    <div className="mb-2 text-xs font-semibold text-muted">Rusttijd voor deze oefening</div>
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
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      className="btn-ghost text-sm"
                      disabled={ei === 0}
                      onClick={() =>
                        updateWorkout((x) => {
                          const arr = [...x.exercises];
                          [arr[ei - 1], arr[ei]] = [arr[ei], arr[ei - 1]];
                          return { ...x, exercises: arr };
                        })
                      }
                    >
                      <ArrowUp className="h-4 w-4" /> Omhoog
                    </button>
                    <button
                      className="btn-ghost text-sm"
                      disabled={ei === w.exercises.length - 1}
                      onClick={() =>
                        updateWorkout((x) => {
                          const arr = [...x.exercises];
                          [arr[ei + 1], arr[ei]] = [arr[ei], arr[ei + 1]];
                          return { ...x, exercises: arr };
                        })
                      }
                    >
                      <ArrowDown className="h-4 w-4" /> Omlaag
                    </button>
                  </div>
                  <button
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-danger/40 py-3 text-sm font-semibold text-danger"
                    onClick={() => {
                      updateWorkout((x) => ({ ...x, exercises: x.exercises.filter((e) => e.id !== we.id) }));
                      setMenuFor(null);
                    }}
                  >
                    <Trash2 className="h-4 w-4" /> Oefening verwijderen
                  </button>
                </div>
              </Sheet>
            </section>
          );
        })}

        <button className="btn-ghost w-full" onClick={() => setPickerOpen(true)}>
          <Plus className="h-5 w-5 text-lime" /> Oefening toevoegen
        </button>

        <textarea
          className="input min-h-20 text-sm"
          placeholder="Notities bij deze training (optioneel)…"
          value={w.note ?? ""}
          onChange={(e) => updateWorkout((x) => ({ ...x, note: e.target.value }))}
        />

        <button className="btn-primary w-full" onClick={finish}>
          <Flag className="h-5 w-5" /> Training afronden
        </button>
        <button
          className="w-full py-3 text-sm font-semibold text-danger"
          onClick={() => {
            if (window.confirm("Training annuleren? Je ingevoerde sets gaan verloren.")) {
              discardWorkout();
              router.push("/");
            }
          }}
        >
          Training annuleren
        </button>
      </div>

      <ExercisePicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={(ids) =>
          updateWorkout((x) => ({
            ...x,
            exercises: [
              ...x.exercises,
              ...ids.map((id) => {
                const ex = getExercise(id)!;
                const last = lastSetsFor(state.history, id);
                return {
                  id: uid(),
                  exerciseId: id,
                  rest: ex.rest,
                  sets: Array.from({ length: Math.max(3, last?.length ?? 0) }, (_, i) => {
                    const p = last?.[Math.min(i, (last?.length ?? 1) - 1)];
                    return { id: uid(), weight: p && p.weight > 0 ? p.weight : null, reps: p?.reps ?? null, done: false };
                  }),
                };
              }),
            ],
          }))
        }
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
            <div key={e.exerciseId} className="flex items-center justify-between gap-2 p-3 text-sm">
              <span className="truncate font-semibold">{ex?.name}</span>
              <span className="shrink-0 text-muted">
                {e.sets.length} sets · {ex?.tracking === "time" ? `${formatNumber(Math.max(...e.sets.map((s) => s.reps)), 2)}s` : `${Math.max(...e.sets.map((s) => s.weight))} kg`}
              </span>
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
