"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  Minus,
  ArrowLeftRight,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Loading from "@/components/Loading";
import ExercisePicker from "@/components/ExercisePicker";
import ExerciseImage from "@/components/ExerciseImage";
import { useStore } from "@/lib/store";
import { getExercise, LEVEL_NAME } from "@/lib/exercises";
import { LEVELS, CATEGORY_LABEL, programCategory } from "@/lib/programs";
import type {
  Program,
  ProgramDay,
  ProgramCategory,
  Exercise,
} from "@/lib/types";
import { uid } from "@/lib/utils";

const REST_OPTIONS = [30, 45, 60, 75, 90, 120, 150, 180, 240];

function ProgramEditor() {
  const id = useSearchParams().get("id") ?? "";
  const router = useRouter();
  const { state, hydrated, saveProgram } = useStore();
  const [draft, setDraft] = useState<Program | null>(null);
  const [pickerFor, setPickerFor] = useState<string | null>(null);
  const [replaceAt, setReplaceAt] = useState<{
    dayId: string;
    index: number;
    exerciseId: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isNew = id === "nieuw";

  useEffect(() => {
    if (!hydrated || draft) return;
    if (isNew) {
      setDraft({
        id: `custom-${uid()}`,
        name: "",
        kind: "workout",
        category: "fitness",
        level: state.profile.level,
        split: "custom",
        daysPerWeek: 1,
        description: "",
        custom: true,
        days: [{ id: uid(), name: "Dag 1", exercises: [] }],
      });
    } else {
      const p = state.customPrograms.find((x) => x.id === id);
      if (p) setDraft(structuredClone(p));
    }
  }, [hydrated, draft, isNew, id, state.customPrograms, state.profile.level]);

  if (!hydrated) return <Loading />;
  if (!draft) {
    return (
      <main>
        <PageHeader title="Training" back="/schemas" />
        <p className="px-4 text-muted">
          Deze training kan niet bewerkt worden. Kies bij een kant-en-klare
          training &apos;Kopiëren &amp; aanpassen&apos;.
        </p>
      </main>
    );
  }

  const set = (patch: Partial<Program>) =>
    setDraft((d) => (d ? { ...d, ...patch } : d));
  const setDay = (dayId: string, fn: (d: ProgramDay) => ProgramDay) =>
    setDraft((p) =>
      p ? { ...p, days: p.days.map((d) => (d.id === dayId ? fn(d) : d)) } : p,
    );

  const isW = draft.kind === "workout";
  const setKind = (k: "workout" | "program") => {
    if (k === "workout" && draft.days.length > 1) {
      if (
        !window.confirm(
          "Een losse workout heeft één sessie. Alleen de eerste dag blijft bewaard. Doorgaan?",
        )
      )
        return;
      set({ kind: k, days: draft.days.slice(0, 1), daysPerWeek: 1 });
      return;
    }
    set({
      kind: k,
      daysPerWeek: k === "workout" ? 1 : Math.max(2, draft.daysPerWeek),
    });
  };

  const save = () => {
    if (!draft.name.trim()) {
      setError("Geef je training een naam.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (!draft.days.length) {
      setError("Voeg minstens één trainingsdag toe.");
      return;
    }
    saveProgram({
      ...draft,
      name: draft.name.trim(),
      daysPerWeek: isW ? 1 : Math.max(1, Math.min(7, draft.daysPerWeek)),
      updatedAt: Date.now(),
    });
    router.push(`/schemas/bekijk?id=${draft.id}`);
  };

  return (
    <main>
      <PageHeader
        title={isNew ? "Nieuwe training" : "Training bewerken"}
        back
        action={
          <button
            onClick={save}
            className="flex items-center gap-1 rounded-full bg-lime px-3 py-2 text-sm font-bold text-black active:scale-95"
          >
            <Save className="h-4 w-4" /> Opslaan
          </button>
        }
      />
      <div className="space-y-4 px-4">
        {error && (
          <div className="rounded-xl border border-danger/40 bg-danger/10 p-3 text-sm text-danger">
            {error}
          </div>
        )}
        <div className="card space-y-3 p-4">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-muted">
              Naam
            </span>
            <input
              className="input"
              placeholder="Bijv. Push-dag of Thuis full body"
              value={draft.name}
              onChange={(e) => {
                setError(null);
                set({ name: e.target.value });
              }}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-muted">
              Omschrijving
            </span>
            <textarea
              className="input min-h-20"
              placeholder="Doel, opmerkingen…"
              value={draft.description}
              onChange={(e) => set({ description: e.target.value })}
            />
          </label>
          <div>
            <span className="mb-1 block text-xs font-semibold text-muted">
              Type
            </span>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-surface-2 p-1">
              {(["workout", "program"] as const).map((k) => (
                <button
                  key={k}
                  onClick={() => setKind(k)}
                  className={`rounded-lg py-2 text-sm font-semibold ${(draft.kind ?? "program") === k ? "bg-lime text-black" : "text-muted"}`}
                >
                  {k === "workout" ? "Losse workout" : "Programma"}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-muted">
                Categorie
              </span>
              <select
                className="input"
                value={programCategory(draft)}
                onChange={(e) =>
                  set({ category: e.target.value as ProgramCategory })
                }
              >
                {(Object.keys(CATEGORY_LABEL) as ProgramCategory[]).map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABEL[c]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-muted">
                Niveau
              </span>
              <select
                className="input"
                value={draft.level}
                onChange={(e) =>
                  set({ level: e.target.value as Program["level"] })
                }
              >
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {LEVEL_NAME[l]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {!isW && (
            <div>
              <span className="mb-1 block text-xs font-semibold text-muted">
                Dagen per week
              </span>
              <Stepper
                value={draft.daysPerWeek}
                min={1}
                max={7}
                onChange={(v) => set({ daysPerWeek: v })}
              />
            </div>
          )}
        </div>

        {draft.days.map((d, di) => (
          <section key={d.id} className="card p-4">
            {isW ? (
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
                Oefeningen
              </h2>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  className="input font-semibold"
                  value={d.name}
                  onChange={(e) =>
                    setDay(d.id, (x) => ({ ...x, name: e.target.value }))
                  }
                  aria-label="Naam trainingsdag"
                />
                <button
                  className="rounded-xl bg-surface-2 p-3 text-danger"
                  aria-label="Dag verwijderen"
                  onClick={() => {
                    if (
                      d.exercises.length === 0 ||
                      window.confirm(`"${d.name}" verwijderen?`)
                    )
                      set({ days: draft.days.filter((x) => x.id !== d.id) });
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}

            <ul className="mt-3 space-y-2">
              {d.exercises.map((pe, i) => {
                const ex = getExercise(pe.exerciseId);
                if (!ex) return null;
                const update = (patch: Partial<typeof pe>) =>
                  setDay(d.id, (x) => ({
                    ...x,
                    exercises: x.exercises.map((y, j) =>
                      j === i ? { ...y, ...patch } : y,
                    ),
                  }));
                const move = (dir: -1 | 1) =>
                  setDay(d.id, (x) => {
                    const arr = [...x.exercises];
                    const j = i + dir;
                    if (j < 0 || j >= arr.length) return x;
                    [arr[i], arr[j]] = [arr[j], arr[i]];
                    return { ...x, exercises: arr };
                  });
                return (
                  <li
                    key={`${pe.exerciseId}-${i}`}
                    className="rounded-2xl border border-line bg-surface-2 p-3"
                  >
                    <div className="flex items-center gap-2">
                      <ExerciseImage
                        exercise={ex}
                        className="h-10 w-10 shrink-0 rounded-lg"
                      />
                      <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                        {ex.name}
                      </span>
                      <button
                        className="rounded-lg p-1.5 text-lime"
                        onClick={() =>
                          setReplaceAt({
                            dayId: d.id,
                            index: i,
                            exerciseId: ex.id,
                          })
                        }
                        aria-label={`${ex.name} vervangen`}
                      >
                        <ArrowLeftRight className="h-4 w-4" />
                      </button>
                      <button
                        className="rounded-lg p-1.5 text-muted disabled:opacity-30"
                        onClick={() => move(-1)}
                        disabled={i === 0}
                        aria-label="Omhoog"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        className="rounded-lg p-1.5 text-muted disabled:opacity-30"
                        onClick={() => move(1)}
                        disabled={i === d.exercises.length - 1}
                        aria-label="Omlaag"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button
                        className="rounded-lg p-1.5 text-danger"
                        onClick={() =>
                          setDay(d.id, (x) => ({
                            ...x,
                            exercises: x.exercises.filter((_, j) => j !== i),
                          }))
                        }
                        aria-label="Verwijderen"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      <div>
                        <span className="mb-1 block text-[10px] font-semibold uppercase text-muted">
                          Sets
                        </span>
                        <Stepper
                          value={pe.sets}
                          min={1}
                          max={12}
                          onChange={(v) => update({ sets: v })}
                          small
                        />
                      </div>
                      <label>
                        <span className="mb-1 block text-[10px] font-semibold uppercase text-muted">
                          {ex.tracking === "time" ? "Duur" : "Reps"}
                        </span>
                        <input
                          className="input !py-2 text-center text-sm"
                          value={pe.reps}
                          onChange={(e) => update({ reps: e.target.value })}
                        />
                      </label>
                      <label>
                        <span className="mb-1 block text-[10px] font-semibold uppercase text-muted">
                          Rust
                        </span>
                        <select
                          className="input !px-2 !py-2 text-sm"
                          value={pe.rest}
                          onChange={(e) =>
                            update({ rest: Number(e.target.value) })
                          }
                        >
                          {[...new Set([...REST_OPTIONS, pe.rest])]
                            .sort((a, b) => a - b)
                            .map((r) => (
                              <option key={r} value={r}>
                                {r < 60
                                  ? `${r}s`
                                  : `${Math.floor(r / 60)}:${String(r % 60).padStart(2, "0")}`}
                              </option>
                            ))}
                        </select>
                      </label>
                    </div>
                  </li>
                );
              })}
            </ul>
            <button
              className="btn-ghost mt-3 w-full text-sm"
              onClick={() => setPickerFor(d.id)}
            >
              <Plus className="h-4 w-4 text-lime" /> Oefening toevoegen
            </button>
          </section>
        ))}

        {!isW && (
          <button
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line py-4 font-semibold text-soft"
            onClick={() =>
              set({
                days: [
                  ...draft.days,
                  {
                    id: uid(),
                    name: `Dag ${draft.days.length + 1}`,
                    exercises: [],
                  },
                ],
              })
            }
          >
            <Plus className="h-5 w-5" /> Trainingsdag toevoegen
          </button>
        )}

        <button className="btn-primary w-full" onClick={save}>
          <Save className="h-4 w-4" /> Training opslaan
        </button>
      </div>

      <ExercisePicker
        open={!!replaceAt}
        mode="single"
        replacing={replaceAt?.exerciseId}
        onClose={() => setReplaceAt(null)}
        onPick={([eid]) => {
          if (!replaceAt) return;
          const ex = getExercise(eid)!;
          const prev = getExercise(replaceAt.exerciseId);
          setDay(replaceAt.dayId, (x) => ({
            ...x,
            exercises: x.exercises.map((y, j) =>
              j === replaceAt.index
                ? {
                    ...y,
                    exerciseId: eid,
                    reps:
                      prev && prev.tracking === ex.tracking
                        ? y.reps
                        : defaultReps(ex),
                    rest: ex.rest,
                  }
                : y,
            ),
          }));
        }}
      />

      <ExercisePicker
        open={!!pickerFor}
        onClose={() => setPickerFor(null)}
        onPick={(ids) => {
          if (!pickerFor) return;
          setDay(pickerFor, (x) => ({
            ...x,
            exercises: [
              ...x.exercises,
              ...ids.map((eid) => {
                const ex = getExercise(eid)!;
                return {
                  exerciseId: eid,
                  sets: 3,
                  reps: defaultReps(ex),
                  rest: ex.rest,
                };
              }),
            ],
          }));
        }}
      />
    </main>
  );
}

function defaultReps(ex: Exercise) {
  return ex.tracking === "time"
    ? "30 s"
    : ex.category === "voetbal"
      ? "5"
      : ex.category === "mobiliteit"
        ? "8"
        : "8-12";
}

function Stepper({
  value,
  min,
  max,
  onChange,
  small,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  small?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between rounded-xl border border-line bg-surface-2 ${small ? "h-[38px]" : "h-[46px]"}`}
    >
      <button
        className="px-2.5 text-muted disabled:opacity-30"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Minder"
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="font-bold tabular-nums">{value}</span>
      <button
        className="px-2.5 text-lime disabled:opacity-30"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Meer"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense>
      <ProgramEditor />
    </Suspense>
  );
}
