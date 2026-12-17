"use client";

import Link from "next/link";
import { Suspense, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, ChevronRight, CalendarCheck } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Loading from "@/components/Loading";
import TrainingCard from "@/components/TrainingCard";
import { useStore } from "@/lib/store";
import { CATEGORY_LABEL, isWorkout, programCategory } from "@/lib/programs";
import type { ProgramCategory } from "@/lib/types";

type Tab = "workouts" | "programmas" | "mijn";
const TABS: { id: Tab; label: string }[] = [
  { id: "workouts", label: "Workouts" },
  { id: "programmas", label: "Programma's" },
  { id: "mijn", label: "Mijn trainingen" },
];
const CATS: ProgramCategory[] = ["fitness", "thuis", "sport"];
const DAYS = [2, 3, 4, 5] as const;

function Trainings() {
  const { state, hydrated, allPrograms } = useStore();
  const params = useSearchParams();
  const router = useRouter();

  // Oude links (?filter=voetbal / ?filter=mijn) blijven werken
  const legacy = params.get("filter");
  const tab: Tab = (params.get("tab") as Tab) ?? (legacy === "mijn" ? "mijn" : legacy ? "programmas" : "workouts");
  const cat = (params.get("cat") as ProgramCategory | null) ?? (legacy === "voetbal" ? "sport" : null);
  const days = Number(params.get("dagen")) || null;

  const go = (next: { tab?: Tab; cat?: ProgramCategory | null; dagen?: number | null }) => {
    const sp = new URLSearchParams();
    const t = next.tab ?? tab;
    sp.set("tab", t);
    const c = next.cat === undefined ? cat : next.cat;
    const d = next.dagen === undefined ? days : next.dagen;
    if (c && t !== "mijn") sp.set("cat", c);
    if (d && t === "programmas") sp.set("dagen", String(d));
    router.replace(`/schemas?${sp.toString()}`, { scroll: false });
  };

  const list = useMemo(() => {
    if (tab === "mijn") return allPrograms.filter((p) => p.custom);
    return allPrograms.filter(
      (p) =>
        !p.custom &&
        (tab === "workouts" ? isWorkout(p) : !isWorkout(p)) &&
        (!cat || programCategory(p) === cat) &&
        (!days || (days === 5 ? p.daysPerWeek >= 5 : p.daysPerWeek === days))
    );
  }, [allPrograms, tab, cat, days]);

  if (!hydrated) return <Loading />;
  const active = allPrograms.find((p) => p.id === state.activeProgramId);

  return (
    <main>
      <PageHeader
        title="Trainingen"
        action={
          <Link href="/schemas/bewerk?id=nieuw" className="flex items-center gap-1 rounded-full bg-lime px-3 py-2 text-sm font-bold text-black active:scale-95">
            <Plus className="h-4 w-4" strokeWidth={3} /> Nieuw
          </Link>
        }
      />
      <div className="space-y-4 px-4 pb-4">
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-surface-2 p-1" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => go({ tab: t.id, dagen: null })}
              className={`rounded-lg py-2 text-[13px] font-semibold transition ${tab === t.id ? "bg-lime text-black" : "text-muted"}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab !== "mijn" && (
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
            <button className="chip" data-active={!cat} onClick={() => go({ cat: null })}>
              Alles
            </button>
            {CATS.map((c) => (
              <button key={c} className="chip" data-active={cat === c} onClick={() => go({ cat: c })}>
                {CATEGORY_LABEL[c]}
              </button>
            ))}
            {tab === "programmas" && <span className="mx-1 w-px shrink-0 bg-line" aria-hidden />}
            {tab === "programmas" &&
              DAYS.map((d) => (
                <button key={d} className="chip" data-active={days === d} onClick={() => go({ dagen: days === d ? null : d })}>
                  {d === 5 ? "5+ dagen" : `${d} dagen`}
                </button>
              ))}
          </div>
        )}

        {tab === "programmas" && active && (
          <Link href="/planning" className="flex items-center gap-3 rounded-2xl border border-lime/40 bg-lime/10 p-3.5">
            <CalendarCheck className="h-5 w-5 text-lime" />
            <div className="min-w-0 flex-1">
              <div className="text-xs text-lime">Actief programma</div>
              <div className="truncate font-semibold">{active.name}</div>
            </div>
            <ChevronRight className="h-5 w-5 text-lime" />
          </Link>
        )}

        {tab === "mijn" && list.length === 0 && (
          <div className="card p-6 text-center">
            <p className="font-semibold">Nog geen eigen trainingen</p>
            <p className="mt-1 text-sm text-muted">Stel zelf een training samen, of open een workout en kies &apos;Kopiëren &amp; aanpassen&apos;.</p>
            <Link href="/schemas/bewerk?id=nieuw" className="btn-primary mt-4">
              <Plus className="h-4 w-4" /> Training maken
            </Link>
          </div>
        )}

        {tab !== "mijn" && list.length === 0 && <p className="py-8 text-center text-sm text-muted">Geen trainingen voor deze filters.</p>}

        <ul className="space-y-3">
          {list.map((p) => (
            <li key={p.id}>
              <TrainingCard p={p} active={p.id === state.activeProgramId} />
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Trainings />
    </Suspense>
  );
}
