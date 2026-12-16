"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Play, CalendarCheck, Copy, Pencil, Trash2, ChevronDown, CalendarX } from "lucide-react";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import Loading from "@/components/Loading";
import Sheet from "@/components/Sheet";
import ExerciseImage from "@/components/ExerciseImage";
import { useStore } from "@/lib/store";
import { useStartWorkout } from "@/hooks/useStartWorkout";
import { getExercise, LEVEL_NAME } from "@/lib/exercises";
import { SPLIT_NAME } from "@/lib/programs";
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

  return (
    <main>
      <PageHeader title={p.name} subtitle={`${LEVEL_NAME[p.level]} · ${SPLIT_NAME[p.split]}`} back="/schemas" />
      <div className="space-y-4 px-4">
        <div className="card p-4">
          <p className="text-sm leading-relaxed text-soft">{p.description || "Eigen trainingsschema."}</p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <Info value={`${p.daysPerWeek}×`} label="per week" />
            <Info value={`${p.days.length}`} label="dagen" />
            <Info value={p.weeks ? `${p.weeks}` : "–"} label="weken" />
          </div>
        </div>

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
          {p.custom ? (
            <Link href={`/schemas/bewerk?id=${p.id}`} className="btn-ghost text-sm">
              <Pencil className="h-4 w-4" /> Bewerken
            </Link>
          ) : (
            <button className="btn-ghost text-sm" onClick={copy}>
              <Copy className="h-4 w-4" /> Kopieer & pas aan
            </button>
          )}
        </div>
        {isActive && (
          <Link href="/planning" className="flex items-center justify-between rounded-2xl border border-lime/40 bg-lime/10 p-3 text-sm">
            <span className="flex items-center gap-2 font-semibold text-lime">
              <CalendarCheck className="h-4 w-4" /> Actief:{" "}
              {state.plan
                .map((s, i) => (s?.programId === p.id ? WEEKDAYS_SHORT[i] : null))
                .filter(Boolean)
                .join(", ")}
            </span>
            <span className="text-xs text-lime">Planning aanpassen</span>
          </Link>
        )}

        <h2 className="pt-2 font-display text-xl font-bold uppercase italic tracking-wide">Trainingsdagen</h2>
        {p.days.length === 0 && <p className="text-sm text-muted">Dit schema heeft nog geen dagen. Bewerk het om oefeningen toe te voegen.</p>}
        <ul className="space-y-3">
          {p.days.map((d) => {
            const open = expanded === d.id;
            const sets = d.exercises.reduce((a, e) => a + e.sets, 0);
            return (
              <li key={d.id} className="card overflow-hidden">
                <button className="flex w-full items-center gap-3 p-4 text-left" onClick={() => setOpenDay(open ? "__none" : d.id)}>
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-xl font-bold uppercase italic">{d.name}</div>
                    <div className="text-xs text-muted">
                      {d.focus ? `${d.focus} · ` : ""}
                      {d.exercises.length} oefeningen · {sets} sets
                    </div>
                  </div>
                  <ChevronDown className={`h-5 w-5 text-muted transition ${open ? "rotate-180" : ""}`} />
                </button>
                {open && (
                  <div className="border-t border-line px-4 pb-4">
                    <ul className="divide-y divide-line">
                      {d.exercises.map((pe, i) => {
                        const ex = getExercise(pe.exerciseId);
                        if (!ex) return null;
                        return (
                          <li key={i}>
                            <Link href={`/bibliotheek/${ex.id}`} className="flex items-center gap-3 py-3">
                              <ExerciseImage exercise={ex} className="h-12 w-12 shrink-0 rounded-lg" />
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-sm font-semibold">{ex.name}</div>
                                <div className="text-xs text-muted">
                                  {pe.sets} × {pe.reps} · rust {pe.rest}s
                                </div>
                              </div>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                    <button className="btn-primary mt-2 w-full text-sm" onClick={() => startDay(p.id, d.id)} disabled={!d.exercises.length}>
                      <Play className="h-4 w-4 fill-current" /> Start {d.name}
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        {p.custom && (
          <button
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-danger/40 py-3 text-sm font-semibold text-danger"
            onClick={() => {
              if (window.confirm(`Schema "${p.name}" definitief verwijderen?`)) {
                deleteProgram(p.id);
                router.push("/schemas");
              }
            }}
          >
            <Trash2 className="h-4 w-4" /> Schema verwijderen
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

function Info({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-xl bg-surface-2 py-2">
      <div className="font-display text-2xl font-bold">{value}</div>
      <div className="text-[11px] text-muted">{label}</div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense>
      <ProgramDetail />
    </Suspense>
  );
}
