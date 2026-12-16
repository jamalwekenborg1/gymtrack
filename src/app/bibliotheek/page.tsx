"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, ChevronRight } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ExerciseImage from "@/components/ExerciseImage";
import { EXERCISES, GROUPS, GROUP_NAME, LEVEL_NAME } from "@/lib/exercises";
import type { Category, GroupId } from "@/lib/types";

function Library() {
  const params = useSearchParams();
  const router = useRouter();
  const cat = (params.get("cat") as Category) === "voetbal" ? "voetbal" : "kracht";
  const groupParam = params.get("groep") as GroupId | null;
  const group = groupParam && GROUPS.some((g) => g.id === groupParam && g.category === cat) ? groupParam : "all";
  const [q, setQ] = useState("");

  const setParams = (c: Category, g: GroupId | "all") => {
    const sp = new URLSearchParams();
    sp.set("cat", c);
    if (g !== "all") sp.set("groep", g);
    router.replace(`/bibliotheek?${sp.toString()}`, { scroll: false });
  };

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return EXERCISES.filter((e) =>
      s
        ? e.name.toLowerCase().includes(s) || GROUP_NAME[e.group].toLowerCase().includes(s) || e.equipment.some((x) => x.toLowerCase().includes(s))
        : e.category === cat && (group === "all" || e.group === group)
    );
  }, [q, cat, group]);

  const grouped = useMemo(() => {
    const m = new Map<GroupId, typeof filtered>();
    for (const e of filtered) {
      if (!m.has(e.group)) m.set(e.group, []);
      m.get(e.group)!.push(e);
    }
    return [...m.entries()];
  }, [filtered]);

  return (
    <main>
      <PageHeader title="Oefeningen" subtitle={`${EXERCISES.length} oefeningen met uitleg en techniek`} />
      <div className="space-y-3 px-4">
        <label className="relative block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input className="input pl-9" placeholder="Zoek op naam, spiergroep of materiaal…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        {!q && (
          <>
            <div className="grid grid-cols-2 gap-1 rounded-2xl border border-line bg-surface p-1">
              {(["kracht", "voetbal"] as Category[]).map((c) => (
                <button
                  key={c}
                  onClick={() => setParams(c, "all")}
                  className={`rounded-xl py-2.5 text-sm font-bold transition ${cat === c ? "bg-lime text-black" : "text-muted"}`}
                >
                  {c === "kracht" ? "Kracht & spieropbouw" : "Voetbalperformance"}
                </button>
              ))}
            </div>
            <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
              <button className="chip" data-active={group === "all"} onClick={() => setParams(cat, "all")}>
                Alles
              </button>
              {GROUPS.filter((g) => g.category === cat).map((g) => (
                <button key={g.id} className="chip" data-active={group === g.id} onClick={() => setParams(cat, g.id)}>
                  {g.name}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="mt-2 space-y-6 px-4 pb-4">
        {grouped.map(([gid, list]) => (
          <section key={gid}>
            <div className="mb-2 flex items-baseline justify-between">
              <h2 className="font-display text-xl font-bold uppercase italic tracking-wide">{GROUP_NAME[gid]}</h2>
              <span className="text-xs text-muted">{list.length} oefeningen</span>
            </div>
            <ul className="space-y-2">
              {list.map((e) => (
                <li key={e.id}>
                  <Link href={`/bibliotheek/${e.id}`} className="card flex items-center gap-3 p-2 pr-3 active:scale-[0.99]">
                    <ExerciseImage exercise={e} className="h-16 w-16 shrink-0 rounded-xl" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold">{e.name}</div>
                      <div className="truncate text-xs text-muted">{e.equipment.join(" · ")}</div>
                      <div className="mt-1 flex gap-1.5">
                        <span className="rounded-md bg-surface-3 px-1.5 py-0.5 text-[10px] font-semibold text-soft">{LEVEL_NAME[e.level]}</span>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {!grouped.length && <p className="py-10 text-center text-muted">Geen oefeningen gevonden voor &quot;{q}&quot;.</p>}
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Library />
    </Suspense>
  );
}
