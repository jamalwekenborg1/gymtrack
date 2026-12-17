"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Trophy, ChartLine, Plus, Play, Heart, ChevronRight } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ExerciseImage from "@/components/ExerciseImage";
import Sheet from "@/components/Sheet";
import { getExercise, GROUP_NAME, LEVEL_NAME, MUSCLE_NAME } from "@/lib/exercises";
import type { Exercise } from "@/lib/types";
import { useStore } from "@/lib/store";
import { useStartWorkout } from "@/hooks/useStartWorkout";
import { personalRecords, exerciseSessions } from "@/lib/stats";
import { formatNumber, formatDate, uid } from "@/lib/utils";

export default function ExerciseDetail() {
  const { id } = useParams<{ id: string }>();
  const ex = getExercise(id);
  const { state, hydrated, updateWorkout, saveProgram, toggleFavorite } = useStore();
  const { start } = useStartWorkout();
  const [addOpen, setAddOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const pr = useMemo(() => personalRecords(state.history).get(id), [state.history, id]);
  const sessions = useMemo(() => exerciseSessions(state.history, id), [state.history, id]);

  if (!ex) {
    return (
      <main>
        <PageHeader title="Niet gevonden" back="/bibliotheek" />
        <p className="px-4 text-muted">Deze oefening bestaat niet.</p>
      </main>
    );
  }

  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 2200);
  };

  const addToActive = () => {
    updateWorkout((w) => ({
      ...w,
      exercises: [
        ...w.exercises,
        {
          id: uid(),
          exerciseId: ex.id,
          rest: ex.rest,
          sets: Array.from({ length: 3 }, () => ({ id: uid(), weight: null, reps: null, done: false })),
        },
      ],
    }));
    flash("Toegevoegd aan je huidige training");
  };

  const fav = state.favorites.includes(ex.id);
  const alternatives = ex.alternatives.map(getExercise).filter((x): x is Exercise => !!x);

  return (
    <main>
      <PageHeader
        title={ex.name}
        back
        action={
          <button
            onClick={() => {
              toggleFavorite(ex.id);
              flash(fav ? "Verwijderd uit favorieten" : "Opgeslagen als favoriet");
            }}
            className={`rounded-full bg-surface-2 p-2.5 ${fav ? "text-lime" : "text-soft"}`}
            aria-pressed={fav}
            aria-label={fav ? "Uit favorieten" : "Opslaan als favoriet"}
          >
            <Heart className={`h-5 w-5 ${fav ? "fill-current" : ""}`} />
          </button>
        }
      />
      <div className="space-y-5 px-4 pb-4">
        <ExerciseImage exercise={ex} variant="hero" className="aspect-[4/3] w-full rounded-3xl border border-line" />

        <div className="grid grid-cols-3 divide-x divide-line rounded-2xl border border-line bg-surface text-center">
          <Fact label="Groep" value={GROUP_NAME[ex.group]} />
          <Fact label="Niveau" value={LEVEL_NAME[ex.level]} />
          <Fact label="Rust" value={`${ex.rest} s`} />
        </div>

        <p className="text-[15px] leading-relaxed text-soft">{ex.description}</p>

        <div className="grid grid-cols-2 gap-2">
          {state.activeWorkout ? (
            <button className="btn-primary text-sm" onClick={addToActive}>
              <Plus className="h-4 w-4" /> Aan training
            </button>
          ) : (
            <button
              className="btn-primary text-sm"
              onClick={() => start({ name: ex.name, exercises: [{ exerciseId: ex.id, sets: 3, reps: ex.tracking === "time" ? "30 s" : "8-12", rest: ex.rest }] })}
            >
              <Play className="h-4 w-4 fill-current" /> Start nu
            </button>
          )}
          <button className="btn-ghost text-sm" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" /> Aan schema
          </button>
        </div>

        <Section title="Spiergroepen">
          <div className="flex flex-wrap gap-1.5">
            {ex.primary.map((m) => (
              <span key={m} className="rounded-full bg-lime px-2.5 py-1 text-xs font-bold text-black">
                {MUSCLE_NAME[m]}
              </span>
            ))}
            {ex.secondary.map((m) => (
              <span key={m} className="rounded-full border border-line px-2.5 py-1 text-xs font-semibold text-soft">
                {MUSCLE_NAME[m]}
              </span>
            ))}
          </div>
        </Section>

        <Section title="Techniek">
          <ol className="space-y-3">
            {ex.technique.map((t, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lime/15 text-xs font-bold text-lime">{i + 1}</span>
                <span className="text-sm leading-relaxed text-soft">{t}</span>
              </li>
            ))}
          </ol>
          {ex.tips.length > 0 && (
            <ul className="mt-4 space-y-2 border-t border-line pt-4">
              {ex.tips.map((t, i) => (
                <li key={i} className="flex gap-2 text-sm text-soft">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime" />
                  {t}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Benodigdheden">
          <p className="text-sm text-soft">{ex.equipment.join(" · ")}</p>
        </Section>

        {alternatives.length > 0 && (
          <Section title="Alternatieven">
            <ul className="space-y-2">
              {alternatives.map((a) => (
                <li key={a.id}>
                  <Link href={`/bibliotheek/${a.id}`} className="flex items-center gap-3 rounded-2xl bg-surface-2 p-2 pr-3 active:opacity-80">
                    <ExerciseImage exercise={a} className="h-12 w-12 shrink-0 rounded-xl" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{a.name}</span>
                      <span className="block truncate text-xs text-muted">{a.equipment.join(", ")}</span>
                    </span>
                    <ChevronRight className="h-4 w-4 text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {hydrated && (
          <section className="card p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted">
                <Trophy className="h-4 w-4 text-lime" /> Jouw records
              </h2>
              {sessions.length > 0 && (
                <Link href={`/voortgang?tab=grafiek&ex=${ex.id}`} className="flex items-center gap-1 text-sm font-semibold text-lime">
                  <ChartLine className="h-4 w-4" /> Grafiek
                </Link>
              )}
            </div>
            {pr ? (
              <div className="grid grid-cols-2 gap-2 text-sm">
                {pr.bestTime && <Rec label="Beste tijd" value={`${formatNumber(pr.bestTime.seconds, 2)} s`} date={pr.bestTime.date} />}
                {pr.maxWeight && <Rec label="Max gewicht" value={`${formatNumber(pr.maxWeight.weight)} kg × ${pr.maxWeight.reps}`} date={pr.maxWeight.date} />}
                {pr.bestE1rm && <Rec label="Geschat 1RM" value={`${Math.round(pr.bestE1rm.value)} kg`} date={pr.bestE1rm.date} />}
                {pr.maxReps && ex.tracking !== "time" && <Rec label="Meeste reps" value={`${pr.maxReps.reps}`} date={pr.maxReps.date} />}
                <Rec label="Sessies" value={`${pr.sessions}`} date={pr.lastDate} />
              </div>
            ) : (
              <p className="text-sm text-muted">Nog geen gegevens. Train deze oefening om je records bij te houden.</p>
            )}
          </section>
        )}
      </div>

      <AddToProgramSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={(programId, dayId) => {
          const p = state.customPrograms.find((x) => x.id === programId);
          if (!p) return;
          saveProgram({
            ...p,
            days: p.days.map((d) =>
              d.id === dayId ? { ...d, exercises: [...d.exercises, { exerciseId: ex.id, sets: 3, reps: ex.tracking === "time" ? "30 s" : "8-12", rest: ex.rest }] } : d
            ),
          });
          setAddOpen(false);
          flash("Toegevoegd aan je schema");
        }}
      />

      {toast && (
        <div className="fixed inset-x-0 top-4 z-[70] flex justify-center px-4">
          <div className="animate-pop rounded-full bg-lime px-4 py-2 text-sm font-bold text-black shadow-xl">{toast}</div>
        </div>
      )}
    </main>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-2 py-3">
      <div className="text-[11px] text-muted">{label}</div>
      <div className="truncate text-sm font-semibold">{value}</div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2.5 text-sm font-semibold uppercase tracking-wider text-muted">{title}</h2>
      {children}
    </section>
  );
}

function Rec({ label, value, date }: { label: string; value: string; date: number }) {
  return (
    <div className="rounded-xl bg-surface-2 p-3">
      <div className="text-[11px] text-muted">{label}</div>
      <div className="font-display text-xl font-bold">{value}</div>
      <div className="text-[10px] text-muted">{formatDate(date)}</div>
    </div>
  );
}

function AddToProgramSheet({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (programId: string, dayId: string) => void }) {
  const { state } = useStore();
  return (
    <Sheet open={open} onClose={onClose} title="Aan schema toevoegen">
      {state.customPrograms.length === 0 ? (
        <div className="py-6 text-center">
          <p className="text-sm text-muted">Je hebt nog geen eigen schema&apos;s.</p>
          <Link href="/schemas/bewerk?id=nieuw" className="btn-primary mt-4">
            <Plus className="h-4 w-4" /> Nieuw schema maken
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {state.customPrograms.map((p) => (
            <div key={p.id}>
              <h3 className="mb-2 font-semibold">{p.name}</h3>
              <div className="space-y-2">
                {p.days.map((d) => (
                  <button key={d.id} onClick={() => onAdd(p.id, d.id)} className="flex w-full items-center justify-between rounded-xl border border-line bg-surface-2 p-3 text-left">
                    <span>{d.name}</span>
                    <Plus className="h-4 w-4 text-lime" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </Sheet>
  );
}
