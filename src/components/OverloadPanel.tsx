"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Check, X, TrendingUp, TrendingDown, Minus, Undo2, ChevronRight } from "lucide-react";
import { useStore } from "@/lib/store";
import { allSuggestions, KIND_LABEL, type Suggestion } from "@/lib/overload";
import { recoveryScore, adviceFor } from "@/lib/recovery";
import { getExercise } from "@/lib/exercises";
import { formatDate, formatNumber } from "@/lib/utils";
import type { LoggedSet } from "@/lib/types";

const kg = (n: number) => `${formatNumber(n)} kg`;

/** "60 kg × 10 · 10 · 9" (sets gegroepeerd per gewicht) */
export function formatSets(sets: LoggedSet[]): string {
  const groups: { w: number; reps: number[] }[] = [];
  for (const s of sets) {
    const g = groups[groups.length - 1];
    if (g && g.w === s.weight) g.reps.push(s.reps);
    else groups.push({ w: s.weight, reps: [s.reps] });
  }
  return groups.map((g) => (g.w > 0 ? `${kg(g.w)} × ${g.reps.join(" · ")}` : `${g.reps.join(" · ")} reps`)).join("  ·  ");
}

function target(s: Pick<Suggestion, "weight" | "reps">) {
  return s.weight > 0 ? `${kg(s.weight)} × ${s.reps}` : `${s.reps} herhalingen`;
}

export default function OverloadPanel() {
  const { state, decideOverload, clearOverload } = useStore();
  const [showDone, setShowDone] = useState(false);
  const rec = useMemo(() => recoveryScore(state), [state]);
  const advice = rec ? adviceFor(rec.score) : null;
  const allow = advice ? advice.allowIncrease : null;
  const list = useMemo(() => allSuggestions(state.history, allow), [state.history, allow]);

  const decided = (s: Suggestion) => {
    const d = state.overload[s.exerciseId];
    return d && d.basedOn === s.basedOn ? d : null;
  };
  const open = list.filter((s) => !decided(s));
  const done = list.filter((s) => decided(s));

  return (
    <div className="mt-4 space-y-4">
      <Link href="/voortgang?tab=herstel" className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3.5">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
            rec ? (rec.score >= 55 ? "bg-lime text-black" : "bg-surface-3 text-white") : "bg-surface-3 text-muted"
          }`}
        >
          {rec ? rec.score : "–"}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">{advice ? `Herstel: ${advice.title.toLowerCase()}` : "Nog geen herstelgegevens vandaag"}</span>
          <span className="block text-xs text-muted">
            {advice
              ? advice.allowIncrease
                ? "Gewichtsverhogingen worden voorgesteld."
                : "Voorstellen houden het gewicht vandaag gelijk."
              : "Registreer slaap en check-in voor persoonlijkere voorstellen."}
          </span>
        </span>
        <ChevronRight className="h-4 w-4 text-muted" />
      </Link>

      {!list.length && (
        <p className="py-6 text-center text-sm text-muted">Train oefeningen met gewicht of herhalingen om voorstellen te krijgen.</p>
      )}

      {open.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-muted">
            {open.length} {open.length === 1 ? "voorstel" : "voorstellen"}
          </h2>
          <ul className="space-y-3">
            {open.map((s) => (
              <SuggestionCard
                key={s.exerciseId}
                s={s}
                onAccept={() => decideOverload({ exerciseId: s.exerciseId, basedOn: s.basedOn, status: "accepted", weight: s.weight, reps: s.reps, decidedAt: Date.now() })}
                onReject={() => decideOverload({ exerciseId: s.exerciseId, basedOn: s.basedOn, status: "rejected", weight: s.weight, reps: s.reps, decidedAt: Date.now() })}
              />
            ))}
          </ul>
        </section>
      )}

      {done.length > 0 && (
        <section>
          <button className="mb-2 text-sm font-semibold uppercase tracking-wider text-muted" onClick={() => setShowDone((v) => !v)} aria-expanded={showDone}>
            Beoordeeld ({done.length}) {showDone ? "▴" : "▾"}
          </button>
          {showDone && (
            <ul className="space-y-2">
              {done.map((s) => {
                const d = decided(s)!;
                const ex = getExercise(s.exerciseId);
                return (
                  <li key={s.exerciseId} className="card flex items-center gap-3 p-3">
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${d.status === "accepted" ? "bg-lime text-black" : "bg-surface-3 text-muted"}`}>
                      {d.status === "accepted" ? <Check className="h-4 w-4" strokeWidth={3} /> : <X className="h-4 w-4" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{ex?.name}</span>
                      <span className="block text-xs text-muted">
                        {d.status === "accepted" ? `Geaccepteerd: ${target(d)} bij je volgende training` : "Afgewezen: je vorige waarden worden ingevuld"}
                      </span>
                    </span>
                    <button className="rounded-lg p-2 text-muted" onClick={() => clearOverload(s.exerciseId)} aria-label={`Beslissing voor ${ex?.name} ongedaan maken`}>
                      <Undo2 className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      {list.length > 0 && (
        <p className="text-xs leading-relaxed text-muted">
          Voorstellen volgen dubbele progressie: eerst herhalingen opbouwen binnen je bereik, daarna gewicht omhoog. Vul tijdens je training per set de RIR
          (herhalingen die je nog over had) in voor nauwkeurigere voorstellen.
        </p>
      )}
    </div>
  );
}

function SuggestionCard({ s, onAccept, onReject }: { s: Suggestion; onAccept: () => void; onReject: () => void }) {
  const ex = getExercise(s.exerciseId);
  if (!ex) return null;
  const diff = s.previous ? s.last.volume - s.previous.volume : null;
  const pct = s.previous && s.previous.volume > 0 && diff !== null ? Math.round((diff / s.previous.volume) * 100) : null;
  const Icon = s.kind === "increase" || s.kind === "reps" ? TrendingUp : s.kind === "deload" ? TrendingDown : Minus;
  return (
    <li className="card p-4" data-testid="overload-card">
      <div className="flex items-start justify-between gap-2">
        <Link href={`/voortgang?tab=grafiek&ex=${ex.id}`} className="min-w-0 font-semibold">
          {ex.name}
        </Link>
        <span
          className={`flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
            s.kind === "increase" ? "bg-lime text-black" : s.kind === "deload" ? "bg-danger/15 text-danger" : "bg-surface-3 text-soft"
          }`}
        >
          <Icon className="h-3 w-3" /> {KIND_LABEL[s.kind]}
        </span>
      </div>

      <dl className="mt-3 space-y-1.5 text-sm">
        <div className="flex gap-3">
          <dt className="w-16 shrink-0 text-muted">{formatDate(s.last.date)}</dt>
          <dd className="min-w-0 font-medium">
            {formatSets(s.last.sets)}
            {s.avgRir !== null && <span className="text-muted"> · RIR {formatNumber(s.avgRir)}</span>}
          </dd>
        </div>
        {s.previous && (
          <div className="flex gap-3">
            <dt className="w-16 shrink-0 text-muted">{formatDate(s.previous.date)}</dt>
            <dd className="min-w-0 text-soft">{formatSets(s.previous.sets)}</dd>
          </div>
        )}
        {pct !== null && s.last.volume > 0 && (
          <div className="flex gap-3">
            <dt className="w-16 shrink-0 text-muted">Volume</dt>
            <dd className={pct > 0 ? "text-lime" : pct < 0 ? "text-danger" : "text-soft"}>
              {pct > 0 ? "+" : ""}
              {pct}% t.o.v. vorige keer
            </dd>
          </div>
        )}
      </dl>

      <div className="mt-3 rounded-xl bg-surface-2 p-3">
        <div className="text-xs text-muted">Volgende training</div>
        <div className="text-lg font-bold">{target(s)}</div>
        <p className="mt-1 text-sm text-soft">{s.reason}</p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button className="btn-ghost text-sm" onClick={onReject} aria-label={`Voorstel voor ${ex.name} afwijzen`}>
          <X className="h-4 w-4" /> Afwijzen
        </button>
        <button className="btn-primary text-sm" onClick={onAccept} aria-label={`Voorstel voor ${ex.name} accepteren`}>
          <Check className="h-4 w-4" /> Accepteren
        </button>
      </div>
    </li>
  );
}
