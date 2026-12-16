"use client";

import { useMemo, useState } from "react";
import { Search, Check } from "lucide-react";
import Sheet from "./Sheet";
import ExerciseImage from "./ExerciseImage";
import { EXERCISES, GROUPS, GROUP_NAME } from "@/lib/exercises";
import type { Category, GroupId } from "@/lib/types";

export default function ExercisePicker({
  open,
  onClose,
  onPick,
  title = "Oefening toevoegen",
}: {
  open: boolean;
  onClose: () => void;
  onPick: (ids: string[]) => void;
  title?: string;
}) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Category>("kracht");
  const [group, setGroup] = useState<GroupId | "all">("all");
  const [selected, setSelected] = useState<string[]>([]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return EXERCISES.filter(
      (e) =>
        (s ? true : e.category === cat) &&
        (s || group === "all" || e.group === group) &&
        (!s || e.name.toLowerCase().includes(s) || GROUP_NAME[e.group].toLowerCase().includes(s))
    );
  }, [q, cat, group]);

  const close = () => {
    setSelected([]);
    setQ("");
    onClose();
  };

  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <Sheet
      open={open}
      onClose={close}
      title={title}
      footer={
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
      }
    >
      <div className="sticky top-0 z-10 -mx-5 space-y-3 bg-surface px-5 pb-3">
        <label className="relative block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input className="input pl-9" placeholder="Zoek oefening…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        {!q && (
          <>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-surface-2 p-1">
              {(["kracht", "voetbal"] as Category[]).map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setCat(c);
                    setGroup("all");
                  }}
                  className={`rounded-lg py-2 text-sm font-bold ${cat === c ? "bg-lime text-black" : "text-muted"}`}
                >
                  {c === "kracht" ? "Kracht" : "Voetbal"}
                </button>
              ))}
            </div>
            <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
              <button className="chip" data-active={group === "all"} onClick={() => setGroup("all")}>
                Alles
              </button>
              {GROUPS.filter((g) => g.category === cat).map((g) => (
                <button key={g.id} className="chip" data-active={group === g.id} onClick={() => setGroup(g.id)}>
                  {g.name}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      <ul className="space-y-2">
        {list.map((e) => {
          const on = selected.includes(e.id);
          return (
            <li key={e.id}>
              <button
                onClick={() => toggle(e.id)}
                className={`flex w-full items-center gap-3 rounded-2xl border p-2 text-left transition ${
                  on ? "border-lime bg-lime/10" : "border-line bg-surface-2"
                }`}
              >
                <ExerciseImage exercise={e} className="h-14 w-14 shrink-0 rounded-xl" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{e.name}</span>
                  <span className="block truncate text-xs text-muted">
                    {GROUP_NAME[e.group]} · {e.equipment.join(", ")}
                  </span>
                </span>
                <span className={`flex h-6 w-6 items-center justify-center rounded-full border ${on ? "border-lime bg-lime text-black" : "border-line"}`}>
                  {on && <Check className="h-4 w-4" strokeWidth={3} />}
                </span>
              </button>
            </li>
          );
        })}
        {!list.length && <li className="py-8 text-center text-sm text-muted">Geen oefeningen gevonden.</li>}
      </ul>
    </Sheet>
  );
}
