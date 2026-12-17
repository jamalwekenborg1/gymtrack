"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Heart } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ExerciseImage from "@/components/ExerciseImage";
import ExerciseFilters from "@/components/ExerciseFilters";
import { EXERCISES, GROUPS, GROUP_NAME, LEVEL_NAME } from "@/lib/exercises";
import { EMPTY_FILTER, filterExercises, type ExFilter } from "@/lib/exerciseFilter";
import { useStore } from "@/lib/store";
import type { Category, GroupId } from "@/lib/types";

const PAGE = 40;

function fromParams(p: URLSearchParams): ExFilter {
  const rawCat = p.get("cat");
  // oude links gebruikten ?cat=voetbal
  const cat = (["kracht", "mobiliteit", "voetbal"] as Category[]).includes(rawCat as Category) ? (rawCat as Category) : "all";
  const g = p.get("groep") as GroupId | null;
  const group = g && GROUPS.some((x) => x.id === g) ? g : "all";
  const groupCat = group !== "all" ? GROUPS.find((x) => x.id === group)!.category : cat;
  return { ...EMPTY_FILTER, cat: groupCat, group, fav: p.get("fav") === "1" };
}

function Library() {
  const params = useSearchParams();
  const router = useRouter();
  const { state, toggleFavorite } = useStore();
  const [f, setF] = useState<ExFilter>(() => fromParams(params));
  const [limit, setLimit] = useState(PAGE);

  const change = (v: ExFilter) => {
    setF(v);
    setLimit(PAGE);
    const sp = new URLSearchParams();
    if (v.cat !== "all") sp.set("cat", v.cat);
    if (v.group !== "all") sp.set("groep", v.group);
    if (v.fav) sp.set("fav", "1");
    const qs = sp.toString();
    router.replace(qs ? `/bibliotheek?${qs}` : "/bibliotheek", { scroll: false });
  };

  const list = useMemo(() => filterExercises(EXERCISES, f, state.favorites), [f, state.favorites]);

  return (
    <main>
      <PageHeader title="Oefeningen" />
      <div className="px-4">
        <ExerciseFilters value={f} onChange={change} />
        <p className="mb-2 mt-4 text-xs text-muted" aria-live="polite">
          {list.length} {list.length === 1 ? "oefening" : "oefeningen"}
        </p>
        <ul className="space-y-2 pb-4">
          {list.slice(0, limit).map((e) => {
            const fav = state.favorites.includes(e.id);
            return (
              <li key={e.id} className="card flex items-center gap-3 p-2 pr-1">
                <Link href={`/bibliotheek/${e.id}`} className="flex min-w-0 flex-1 items-center gap-3 active:opacity-80">
                  <ExerciseImage exercise={e} className="h-[72px] w-[72px] shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold">{e.name}</div>
                    <div className="mt-0.5 truncate text-xs text-muted">
                      {GROUP_NAME[e.group]} · {LEVEL_NAME[e.level]}
                    </div>
                    <div className="truncate text-xs text-muted">{e.equipment.join(", ")}</div>
                  </div>
                </Link>
                <button
                  onClick={() => toggleFavorite(e.id)}
                  className={`shrink-0 rounded-full p-2.5 ${fav ? "text-lime" : "text-muted"}`}
                  aria-pressed={fav}
                  aria-label={fav ? `${e.name} uit favorieten` : `${e.name} als favoriet opslaan`}
                >
                  <Heart className={`h-5 w-5 ${fav ? "fill-current" : ""}`} />
                </button>
              </li>
            );
          })}
        </ul>
        {list.length > limit && (
          <button className="btn-ghost mb-4 w-full text-sm" onClick={() => setLimit((l) => l + PAGE)}>
            Meer laden ({list.length - limit})
          </button>
        )}
        {!list.length && (
          <p className="py-10 text-center text-sm text-muted">
            {f.fav && !state.favorites.length ? "Nog geen favorieten. Tik op het hartje bij een oefening." : "Geen oefeningen gevonden."}
          </p>
        )}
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
