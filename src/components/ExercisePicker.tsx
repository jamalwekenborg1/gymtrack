"use client";

import { useMemo, useState } from "react";
import { Check, Heart } from "lucide-react";
import Sheet from "./Sheet";
import ExerciseImage from "./ExerciseImage";
import ExerciseFilters from "./ExerciseFilters";
import { EXERCISES, GROUP_NAME, getExercise } from "@/lib/exercises";
import { EMPTY_FILTER, filterExercises, type ExFilter } from "@/lib/exerciseFilter";
import { useStore } from "@/lib/store";
import type { Exercise } from "@/lib/types";

const PAGE = 60;

/**
 * Oefeningkiezer.
 * - mode "multi": meerdere oefeningen selecteren en toevoegen.
 * - mode "single": één oefening kiezen (bijv. vervangen); `suggest` toont alternatieven bovenaan.
 */
export default function ExercisePicker({
  open,
  onClose,
  onPick,
  title,
  mode = "multi",
  replacing,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (ids: string[]) => void;
  title?: string;
  mode?: "multi" | "single";
  /** Id van de oefening die vervangen wordt: alternatieven worden voorgesteld */
  replacing?: string;
}) {
  const { state } = useStore();
  const [f, setF] = useState<ExFilter>(EMPTY_FILTER);
  const [selected, setSelected] = useState<string[]>([]);
  const [limit, setLimit] = useState(PAGE);

  const list = useMemo(() => filterExercises(EXERCISES, f, state.favorites), [f, state.favorites]);
  const current = replacing ? getExercise(replacing) : undefined;
  const pristine = !f.q && f.cat === "all" && f.group === "all" && f.gear === "all" && f.level === "all" && !f.fav;
  const suggestions = current && pristine ? current.alternatives.map(getExercise).filter((e): e is Exercise => !!e) : [];
  const rest = suggestions.length ? list.filter((e) => e.id !== replacing && !current!.alternatives.includes(e.id)) : list.filter((e) => e.id !== replacing);

  const close = () => {
    setSelected([]);
    setF(EMPTY_FILTER);
    setLimit(PAGE);
    onClose();
  };

  const tap = (id: string) => {
    if (mode === "single") {
      onPick([id]);
      close();
      return;
    }
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  const Row = ({ e }: { e: Exercise }) => {
    const on = selected.includes(e.id);
    const fav = state.favorites.includes(e.id);
    return (
      <li>
        <button
          onClick={() => tap(e.id)}
          className={`flex w-full items-center gap-3 rounded-2xl border p-2 text-left transition active:scale-[0.99] ${
            on ? "border-lime bg-lime/10" : "border-line bg-surface-2"
          }`}
        >
          <ExerciseImage exercise={e} className="h-14 w-14 shrink-0 rounded-xl" />
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5">
              <span className="truncate font-semibold">{e.name}</span>
              {fav && <Heart className="h-3.5 w-3.5 shrink-0 fill-lime text-lime" aria-label="Favoriet" />}
            </span>
            <span className="block truncate text-xs text-muted">
              {GROUP_NAME[e.group]} · {e.equipment.join(", ")}
            </span>
          </span>
          {mode === "multi" && (
            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${on ? "border-lime bg-lime text-black" : "border-line"}`}>
              {on && <Check className="h-4 w-4" strokeWidth={3} />}
            </span>
          )}
        </button>
      </li>
    );
  };

  return (
    <Sheet
      open={open}
      onClose={close}
      title={title ?? (mode === "single" ? "Oefening vervangen" : "Oefeningen toevoegen")}
      footer={
        mode === "multi" ? (
          <button
            className="btn-primary w-full"
            disabled={!selected.length}
            onClick={() => {
              onPick(selected);
              close();
            }}
          >
            {selected.length ? `${selected.length} oefening${selected.length > 1 ? "en" : ""} toevoegen` : "Selecteer oefeningen"}
          </button>
        ) : undefined
      }
    >
      <div className="sticky top-0 z-10 -mx-5 bg-surface px-5 pb-3">
        <ExerciseFilters
          value={f}
          onChange={(v) => {
            setF(v);
            setLimit(PAGE);
          }}
        />
      </div>
      {suggestions.length > 0 && (
        <section className="mb-4">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-lime">Alternatieven voor {current!.name}</h3>
          <ul className="space-y-2">
            {suggestions.map((e) => (
              <Row key={e.id} e={e} />
            ))}
          </ul>
          <h3 className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wider text-muted">Alle oefeningen</h3>
        </section>
      )}
      <ul className="space-y-2">
        {rest.slice(0, limit).map((e) => (
          <Row key={e.id} e={e} />
        ))}
        {!rest.length && <li className="py-8 text-center text-sm text-muted">Geen oefeningen gevonden.</li>}
      </ul>
      {rest.length > limit && (
        <button className="btn-ghost mt-3 w-full text-sm" onClick={() => setLimit((l) => l + PAGE)}>
          Meer laden ({rest.length - limit})
        </button>
      )}
    </Sheet>
  );
}
