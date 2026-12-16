"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarDays, Moon, ChevronRight } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Loading from "@/components/Loading";
import Sheet from "@/components/Sheet";
import { useStore } from "@/lib/store";
import { WEEKDAYS, weekdayIndex } from "@/lib/utils";

export default function PlanningPage() {
  const { state, hydrated, allPrograms, getProgram, setPlanSlot, deactivateProgram } = useStore();
  const [editing, setEditing] = useState<number | null>(null);
  const [progId, setProgId] = useState<string>("");

  if (!hydrated) return <Loading />;
  const active = getProgram(state.activeProgramId);
  const today = weekdayIndex();

  const openEdit = (i: number) => {
    setProgId(state.plan[i]?.programId ?? state.activeProgramId ?? allPrograms[0]?.id ?? "");
    setEditing(i);
  };
  const prog = getProgram(progId);

  return (
    <main>
      <PageHeader title="Planning" subtitle="Je vaste trainingsweek" back />
      <div className="space-y-4 px-4">
        <Link href={active ? `/schemas/bekijk?id=${active.id}` : "/schemas"} className="card flex items-center gap-3 p-4">
          <CalendarDays className="h-6 w-6 text-lime" />
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-bold uppercase tracking-widest text-muted">Actief schema</div>
            <div className="truncate font-semibold">{active?.name ?? "Geen – kies een schema"}</div>
          </div>
          <ChevronRight className="h-5 w-5 text-muted" />
        </Link>

        <p className="text-sm text-muted">Tik op een dag om een training in te plannen of er een rustdag van te maken.</p>

        <ul className="space-y-2">
          {WEEKDAYS.map((w, i) => {
            const slot = state.plan[i];
            const p = slot ? getProgram(slot.programId) : undefined;
            const d = p?.days.find((x) => x.id === slot?.dayId);
            return (
              <li key={i}>
                <button
                  onClick={() => openEdit(i)}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left active:scale-[0.99] ${
                    i === today ? "border-lime/40 bg-lime/5" : "border-line bg-surface"
                  }`}
                >
                  <div className="w-24 shrink-0">
                    <div className={`font-semibold ${i === today ? "text-lime" : ""}`}>{w}</div>
                    {i === today && <div className="text-[10px] font-bold uppercase text-lime">Vandaag</div>}
                  </div>
                  <div className="min-w-0 flex-1">
                    {d ? (
                      <>
                        <div className="truncate font-semibold">{d.name}</div>
                        <div className="truncate text-xs text-muted">{p?.name}</div>
                      </>
                    ) : (
                      <div className="flex items-center gap-1.5 text-sm text-muted">
                        <Moon className="h-4 w-4" /> Rust
                      </div>
                    )}
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted" />
                </button>
              </li>
            );
          })}
        </ul>

        {active && (
          <button
            className="w-full py-3 text-sm font-semibold text-danger"
            onClick={() => window.confirm("Planning leegmaken en schema deactiveren?") && deactivateProgram()}
          >
            Planning wissen
          </button>
        )}
      </div>

      <Sheet open={editing !== null} onClose={() => setEditing(null)} title={editing !== null ? WEEKDAYS[editing] : ""}>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-muted">Schema</span>
          <select className="input" value={progId} onChange={(e) => setProgId(e.target.value)}>
            {allPrograms.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
                {p.custom ? " (eigen)" : ""}
              </option>
            ))}
          </select>
        </label>
        <div className="mt-4 space-y-2">
          {prog?.days.map((d) => {
            const on = editing !== null && state.plan[editing]?.programId === prog.id && state.plan[editing]?.dayId === d.id;
            return (
              <button
                key={d.id}
                onClick={() => {
                  if (editing === null) return;
                  setPlanSlot(editing, { programId: prog.id, dayId: d.id });
                  setEditing(null);
                }}
                className={`flex w-full items-center justify-between rounded-xl border p-3 text-left ${on ? "border-lime bg-lime/10" : "border-line bg-surface-2"}`}
              >
                <span>
                  <span className="block font-semibold">{d.name}</span>
                  <span className="block text-xs text-muted">{d.exercises.length} oefeningen</span>
                </span>
                {on && <span className="text-xs font-bold text-lime">Gepland</span>}
              </button>
            );
          })}
          <button
            onClick={() => {
              if (editing === null) return;
              setPlanSlot(editing, null);
              setEditing(null);
            }}
            className="flex w-full items-center gap-2 rounded-xl border border-line bg-surface-2 p-3 text-left"
          >
            <Moon className="h-4 w-4 text-muted" /> Rustdag
          </button>
        </div>
      </Sheet>
    </main>
  );
}
