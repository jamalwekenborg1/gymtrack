"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Play, CalendarCheck, Copy, Pencil, Trash2, ChevronDown, CalendarX } from "lucide-react";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import Loading from "@/components/Loading";
import Sheet from "@/components/Sheet";
import ExerciseImage from "@/components/ExerciseImage";
import WorkoutImage from "@/components/WorkoutImage";
import { estimateMinutes } from "@/components/TrainingCard";
import { useStore } from "@/lib/store";
import { useStartWorkout } from "@/hooks/useStartWorkout";
import { getExercise, LEVEL_NAME } from "@/lib/exercises";
import { CATEGORY_LABEL, isWorkout, programCategory } from "@/lib/programs";
import type { ProgramDay } from "@/lib/types";
import { uid, WEEKDAYS, WEEKDAYS_SHORT } from "@/lib/utils";

function ProgramDetail() {
  const id = useSearchParams().get("id") ?? "";
  const router = useRouter();
  const { state, hydrated, getProgram, saveProgram, deleteProgram, activateProgram, deactivateProgram } = useStore();
  const { startDay } = useStartWorkout();
  const [openDay, setOpenDay] = useState<string | null>(null);
  const [planOpen, setPlanOpen] = useState(false);
  const [days, setDays] = useState<number[]>([]);

  if (!hydrated) return <Loading />;
  const p = getProgram(id);
  if (!p) {
    return (
      <main>
        <PageHeader title="Niet gevonden" back="/schemas" />
        <p className="px-4 text-muted">Dit schema bestaat niet (meer).</p>
      </main>
    );
  }
  const isActive = state.activeProgramId === p.id;
  const expanded = openDay ?? p.days[0]?.id;

  const copy = () => {
    const nid = `custom-${uid()}`;
    saveProgram({ ...structuredClone(p), id: nid, name: `${p.name} (kopie)`, custom: true, basedOn: p.id, split: p.split });
    router.push(`/schemas/bewerk?id=${nid}`);
  };

  const openPlan = () => {
    const n = Math.min(7, p.daysPerWeek);
    const pref = state.profile.trainingDays.length === n ? state.profile.trainingDays : ({ 1: [2], 2: [1, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] } as Record<number, number[]>)[n];
    setDays(pref ?? [0, 2, 4]);
    setPlanOpen(true);
  };

  const single = isWorkout(p) || p.days.length === 1;
  const meta = [
    p.custom ? "Eigen training" : CATEGORY_LABEL[programCategory(p)],
    LEVEL_NAME[p.level],
    isWorkout(p) ? `±${estimateMinutes(p)} min` : `${p.daysPerWeek}× per week`,
    !isWorkout(p) && p.weeks ? `${p.weeks} weken` : null,
  ].filter(Boolean);

  const editBtn = p.custom ? (
    <Link href={`/schemas/bewerk?id=${p.id}`} className="btn-ghost text-sm">
      <Pencil className="h-4 w-4" /> Bewerken
    </Link>
  ) : (
    <button className="btn-ghost text-sm" onClick={copy}>
      <Copy className="h-4 w-4" /> Kopiëren & aanpassen
    </button>
  );

  return (
    <main>
      <PageHeader title={p.name} back="/schemas" />
      <div className="space-y-5 px-4 pb-4">
        <WorkoutImage program={p} className="h-44 w-full rounded-3xl border border-line" />
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">{meta.join(" · ")}</div>
          {p.description && <p className="mt-2 text-[15px] leading-relaxed text-soft">{p.description}</p>}
        </div>

        {single && p.days[0] ? (
          <>
            <button className="btn-primary w-full py-4 text-base" onClick={() => startDay(p.id, p.days[0].id)} disabled={!p.days[0].exercises.length}>
              <Play className="h-5 w-5 fill-current" /> Start training
            </button>
            <div className={`grid gap-2 ${isWorkout(p) ? "grid-cols-1" : "grid-cols-2"}`}>
              {editBtn}
              {!isWorkout(p) &&
                (isActive ? (
                  <button className="btn-ghost text-sm" onClick={deactivateProgram}>
                    <CalendarX className="h-4 w-4" /> Deactiveren
                  </button>
                ) : (
                  <button className="btn-ghost text-sm" onClick={openPlan}>
                    <CalendarCheck className="h-4 w-4" /> Inplannen
                  </button>
                ))}
            </div>
            <section>
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-muted">
                {p.days[0].exercises.length} oefeningen
              </h2>
              <ExerciseList d={p.days[0]} />
            </section>
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2">
              {isActive ? (
                <button className="btn-ghost text-sm" onClick={deactivateProgram}>
                  <CalendarX className="h-4 w-4" /> Deactiveren
                </button>
              ) : (
                <button className="btn-primary text-sm" onClick={openPlan} disabled={!p.days.length}>
                  <CalendarCheck className="h-4 w-4" /> Activeer & plan
                </button>
              )}
              {editBtn}
            </div>
            {isActive && (
              <Link href="/planning" className="flex items-center justify-between rounded-2xl border border-lime/40 bg-lime/10 p-3 text-sm">
                <span className="font-semibold text-lime">
                  Actief:{" "}
                  {state.plan
                    .map((s, i) => (s?.programId === p.id ? WEEKDAYS_SHORT[i] : null))
                    .filter(Boolean)
                    .join(", ") || "geen dagen gepland"}
                </span>
                <span className="text-xs text-lime">Planning aanpassen</span>
              </Link>
            )}

            <section>
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-muted">{p.days.length} trainingsdagen</h2>
              {p.days.length === 0 && <p className="text-sm text-muted">Nog geen dagen. Bewerk de training om oefeningen toe te voegen.</p>}
              <ul className="space-y-3">
                {p.days.map((d) => {
                  const open = expanded === d.id;
                  return (
                    <li key={d.id} className="card overflow-hidden">
                      <button className="flex w-full items-center gap-3 p-4 text-left" onClick={() => setOpenDay(open ? "__none" : d.id)} aria-expanded={open}>
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold">{d.name}</div>
                          <div className="text-xs text-muted">
                            {d.focus ? `${d.focus} · ` : ""}
                            {d.exercises.length} oefeningen
                          </div>
                        </div>
                        <ChevronDown className={`h-5 w-5 text-muted transition ${open ? "rotate-180" : ""}`} />
                      </button>
                      {open && (
                        <div className="border-t border-line px-4 pb-4">
                          <ExerciseList d={d} />
                          <button className="btn-primary mt-2 w-full text-sm" onClick={() => startDay(p.id, d.id)} disabled={!d.exercises.length}>
                            <Play className="h-4 w-4 fill-current" /> Start {d.name}
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          </>
        )}

        {p.custom && (
          <button
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-danger/40 py-3 text-sm font-semibold text-danger"
            onClick={() => {
              if (window.confirm(`Training "${p.name}" definitief verwijderen?`)) {
                deleteProgram(p.id);
                router.push("/schemas?tab=mijn");
              }
            }}
          >
            <Trash2 className="h-4 w-4" /> Verwijderen
          </button>
        )}
      </div>

      <Sheet
        open={planOpen}
        onClose={() => setPlanOpen(false)}
        title="Plan je week"
        footer={
          <button
            className="btn-primary w-full"
            disabled={!days.length}
            onClick={() => {
              activateProgram(p.id, days);
              setPlanOpen(false);
              router.push("/");
            }}
          >
            <CalendarCheck className="h-4 w-4" /> Activeren ({days.length} dagen)
          </button>
        }
      >
        <p className="mb-4 text-sm text-muted">
          Kies op welke dagen je traint. Advies voor dit schema: <b className="text-white">{p.daysPerWeek}× per week</b>. De trainingsdagen worden op volgorde verdeeld.
        </p>
        <div className="space-y-2">
          {WEEKDAYS.map((w, i) => {
            const on = days.includes(i);
            const idx = [...days].sort((a, b) => a - b).indexOf(i);
            return (
              <button
                key={i}
                onClick={() => setDays((d) => (on ? d.filter((x) => x !== i) : [...d, i]))}
                className={`flex w-full items-center justify-between rounded-xl border p-3 text-left ${on ? "border-lime bg-lime/10" : "border-line bg-surface-2"}`}
              >
                <span className="font-semibold">{w}</span>
                <span className={`text-sm ${on ? "text-lime" : "text-muted"}`}>{on ? p.days[idx % p.days.length]?.name : "Rust"}</span>
              </button>
            );
          })}
        </div>
      </Sheet>
    </main>
  );
}

function ExerciseList({ d }: { d: ProgramDay }) {
  return (
    <ul className="divide-y divide-line">
      {d.exercises.map((pe, i) => {
        const ex = getExercise(pe.exerciseId);
        if (!ex) return null;
        return (
          <li key={i}>
            <Link href={`/bibliotheek/${ex.id}`} className="flex items-center gap-3 py-2.5">
              <ExerciseImage exercise={ex} className="h-12 w-12 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{ex.name}</div>
                <div className="text-xs text-muted">
                  {pe.sets} × {pe.reps} · rust {pe.rest} s
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function Page() {
  return (
    <Suspense>
      <ProgramDetail />
    </Suspense>
  );
}
