"use client";

import Link from "next/link";
import { Suspense, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, ChevronRight, CalendarCheck, Zap, Pencil } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Loading from "@/components/Loading";
import { useStore } from "@/lib/store";
import { SPLIT_NAME } from "@/lib/programs";
import { LEVEL_NAME } from "@/lib/exercises";
import type { Program } from "@/lib/types";

const FILTERS = [
  { id: "alle", label: "Alle" },
  { id: "mijn", label: "Mijn schema's" },
  { id: "beginner", label: "Beginner" },
  { id: "gemiddeld", label: "Gemiddeld" },
  { id: "gevorderd", label: "Gevorderd" },
  { id: "ppl", label: "Push/Pull/Legs" },
  { id: "upper-lower", label: "Upper/Lower" },
  { id: "full-body", label: "Full Body" },
  { id: "voetbal", label: "Voetbal" },
];

function Programs() {
  const { state, hydrated, allPrograms } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const filter = params.get("filter") ?? "alle";

  const list = useMemo(() => {
    return allPrograms.filter((p) => {
      switch (filter) {
        case "alle":
          return true;
        case "mijn":
          return p.custom;
        case "beginner":
        case "gemiddeld":
        case "gevorderd":
          return p.level === filter && p.split !== "voetbal";
        default:
          return p.split === filter;
      }
    });
  }, [allPrograms, filter]);

  if (!hydrated) return <Loading />;
  const active = allPrograms.find((p) => p.id === state.activeProgramId);

  return (
    <main>
      <PageHeader
        title="Schema's"
        subtitle="Programma's en eigen trainingsschema's"
        action={
          <Link href="/schemas/bewerk?id=nieuw" className="flex items-center gap-1 rounded-full bg-lime px-3 py-2 text-sm font-bold text-black active:scale-95">
            <Plus className="h-4 w-4" strokeWidth={3} /> Nieuw
          </Link>
        }
      />
      <div className="px-4">
        {active && (
          <Link href={`/schemas/bekijk?id=${active.id}`} className="mb-4 flex items-center gap-3 rounded-2xl border border-lime/40 bg-lime/10 p-4">
            <CalendarCheck className="h-6 w-6 text-lime" />
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold uppercase tracking-widest text-lime">Actief schema</div>
              <div className="truncate font-semibold">{active.name}</div>
            </div>
            <ChevronRight className="h-5 w-5 text-lime" />
          </Link>
        )}

        <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              className="chip"
              data-active={filter === f.id}
              onClick={() => router.replace(f.id === "alle" ? "/schemas" : `/schemas?filter=${f.id}`, { scroll: false })}
            >
              {f.label}
            </button>
          ))}
        </div>

        {filter === "mijn" && list.length === 0 && (
          <div className="card p-6 text-center">
            <p className="font-semibold">Nog geen eigen schema&apos;s</p>
            <p className="mt-1 text-sm text-muted">Stel je eigen schema samen of kopieer een bestaand programma en pas het aan.</p>
            <Link href="/schemas/bewerk?id=nieuw" className="btn-primary mt-4">
              <Plus className="h-4 w-4" /> Schema maken
            </Link>
          </div>
        )}

        <ul className="space-y-3">
          {list.map((p) => (
            <li key={p.id}>
              <ProgramCard p={p} active={p.id === state.activeProgramId} />
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

function ProgramCard({ p, active }: { p: Program; active: boolean }) {
  const exCount = p.days.reduce((a, d) => a + d.exercises.length, 0);
  return (
    <Link
      href={`/schemas/bekijk?id=${p.id}`}
      className={`block overflow-hidden rounded-2xl border p-4 active:scale-[0.99] ${
        p.split === "voetbal" ? "border-line bg-[linear-gradient(135deg,#1a2608,#131316_55%)]" : "card"
      } ${active ? "!border-lime" : ""}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <span className="rounded-md bg-lime px-1.5 py-0.5 text-[10px] font-bold uppercase text-black">{LEVEL_NAME[p.level]}</span>
          <span className="rounded-md bg-surface-3 px-1.5 py-0.5 text-[10px] font-bold uppercase text-soft">{SPLIT_NAME[p.split]}</span>
          {p.custom && (
            <span className="flex items-center gap-1 rounded-md bg-surface-3 px-1.5 py-0.5 text-[10px] font-bold uppercase text-lime">
              <Pencil className="h-2.5 w-2.5" /> Eigen
            </span>
          )}
        </div>
        {p.split === "voetbal" && <Zap className="h-5 w-5 text-lime" />}
      </div>
      <h3 className="mt-2 font-display text-2xl font-bold uppercase italic leading-tight">{p.name}</h3>
      <p className="mt-1 line-clamp-2 text-sm text-muted">{p.description || "Eigen trainingsschema"}</p>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 whitespace-nowrap text-xs font-semibold text-soft">
        <span>{p.daysPerWeek}× per week</span>
        <span>{p.days.length} trainingsdagen</span>
        <span>{exCount} oefeningen</span>
        {p.weeks && <span>{p.weeks} weken</span>}
      </div>
    </Link>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Programs />
    </Suspense>
  );
}
