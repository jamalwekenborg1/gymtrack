"use client";

import { useState } from "react";
import { Search, SlidersHorizontal, Heart, X } from "lucide-react";
import {
  EXERCISES,
  GROUPS,
  GEAR_NAME,
  LEVEL_NAME,
  CATEGORY_NAME,
} from "@/lib/exercises";
import { activeFilterCount, type ExFilter } from "@/lib/exerciseFilter";
import type { Category, Gear, Level } from "@/lib/types";

const CATS: (Category | "all")[] = ["all", "kracht", "mobiliteit", "voetbal"];
const LEVELS: Level[] = ["beginner", "gemiddeld", "gevorderd"];
// Alleen materiaal tonen dat echt voorkomt, zodat geen filter leeg uitkomt
const GEARS = (Object.keys(GEAR_NAME) as Gear[]).filter((g) =>
  EXERCISES.some((e) => e.gear.includes(g)),
);

export default function ExerciseFilters({
  value,
  onChange,
  stickyClass = "",
}: {
  value: ExFilter;
  onChange: (f: ExFilter) => void;
  stickyClass?: string;
}) {
  const [open, setOpen] = useState(activeFilterCount(value) > 0);
  const set = (p: Partial<ExFilter>) => onChange({ ...value, ...p });
  const count = activeFilterCount(value);
  const groups = GROUPS.filter(
    (g) => value.cat === "all" || g.category === value.cat,
  );

  return (
    <div className={`space-y-3 ${stickyClass}`}>
      <div className="flex gap-2">
        <label className="relative block flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            className="input pl-9 pr-9"
            type="search"
            placeholder="Zoek oefening of spier"
            value={value.q}
            onChange={(e) => set({ q: e.target.value })}
            aria-label="Zoek oefening"
          />
          {value.q && (
            <button
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted"
              onClick={() => set({ q: "" })}
              aria-label="Zoekterm wissen"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </label>
        <button
          onClick={() => set({ fav: !value.fav })}
          className={`flex w-11 shrink-0 items-center justify-center rounded-[0.8rem] border ${value.fav ? "border-lime bg-lime/15 text-lime" : "border-line bg-surface-2 text-muted"}`}
          aria-pressed={value.fav}
          aria-label="Alleen favorieten"
        >
          <Heart
            className={`h-[18px] w-[18px] ${value.fav ? "fill-current" : ""}`}
          />
        </button>
        <button
          onClick={() => setOpen((o) => !o)}
          className={`relative flex w-11 shrink-0 items-center justify-center rounded-[0.8rem] border ${open || count ? "border-lime/60 text-lime" : "border-line text-muted"} bg-surface-2`}
          aria-expanded={open}
          aria-label="Filters"
        >
          <SlidersHorizontal className="h-[18px] w-[18px]" />
          {count > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-lime text-[10px] font-bold text-black">
              {count}
            </span>
          )}
        </button>
      </div>

      <div className="grid grid-cols-4 gap-1 rounded-xl bg-surface-2 p-1">
        {CATS.map((c) => (
          <button
            key={c}
            onClick={() => set({ cat: c, group: "all" })}
            className={`rounded-lg py-2 text-[13px] font-semibold transition ${value.cat === c ? "bg-lime text-black" : "text-muted"}`}
          >
            {c === "all" ? "Alles" : CATEGORY_NAME[c]}
          </button>
        ))}
      </div>

      {groups.length > 1 && (
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          <button
            className="chip"
            data-active={value.group === "all"}
            onClick={() => set({ group: "all" })}
          >
            Alle spiergroepen
          </button>
          {groups.map((g) => (
            <button
              key={g.id}
              className="chip"
              data-active={value.group === g.id}
              onClick={() => set({ group: g.id })}
            >
              {g.name}
            </button>
          ))}
        </div>
      )}

      {open && (
        <div className="space-y-3 rounded-2xl border border-line bg-surface p-3">
          <div>
            <div className="mb-2 text-xs font-semibold text-muted">
              Materiaal
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                className="chip"
                data-active={value.gear === "all"}
                onClick={() => set({ gear: "all" })}
              >
                Alles
              </button>
              {GEARS.map((g) => (
                <button
                  key={g}
                  className="chip"
                  data-active={value.gear === g}
                  onClick={() => set({ gear: g })}
                >
                  {GEAR_NAME[g]}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-2 text-xs font-semibold text-muted">
              Moeilijkheid
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                className="chip"
                data-active={value.level === "all"}
                onClick={() => set({ level: "all" })}
              >
                Alles
              </button>
              {LEVELS.map((l) => (
                <button
                  key={l}
                  className="chip"
                  data-active={value.level === l}
                  onClick={() => set({ level: l })}
                >
                  {LEVEL_NAME[l]}
                </button>
              ))}
            </div>
          </div>
          {count > 0 && (
            <button
              className="text-sm font-semibold text-lime"
              onClick={() => set({ gear: "all", level: "all" })}
            >
              Filters wissen
            </button>
          )}
        </div>
      )}
    </div>
  );
}
