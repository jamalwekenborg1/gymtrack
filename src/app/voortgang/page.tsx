"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Trophy, Trash2, ChevronDown, Clock, Dumbbell, ChartLine, History, Search, Settings, TrendingUp, Camera } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Loading from "@/components/Loading";
import ExerciseImage from "@/components/ExerciseImage";
import ExercisePhoto from "@/components/ExercisePhoto";
import { useAllPhotos } from "@/lib/photos";
import { LineChart, BarChart } from "@/components/Charts";
import OverloadPanel from "@/components/OverloadPanel";
import RecoveryPanel from "@/components/RecoveryPanel";
import { useStore } from "@/lib/store";
import { EXERCISES, getExercise, GROUP_NAME } from "@/lib/exercises";
import { exerciseSessions, personalRecords, weeklyVolume, logVolume, logSetCount, LOWER_IS_BETTER } from "@/lib/stats";
import { formatDate, formatDuration, formatNumber } from "@/lib/utils";

type Tab = "overload" | "grafiek" | "records" | "historie" | "herstel";
const TABS: Tab[] = ["overload", "grafiek", "records", "historie", "herstel"];
type Metric = "e1rm" | "maxWeight" | "volume" | "maxReps" | "best";

function Progress() {
  const { state, hydrated } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const tab = (TABS.includes(params.get("tab") as Tab) ? params.get("tab") : "overload") as Tab;
  const section = tab === "herstel" ? "herstel" : "training";

  const setTab = (t: Tab) => {
    const sp = new URLSearchParams(params.toString());
    sp.set("tab", t);
    router.replace(`/voortgang?${sp.toString()}`, { scroll: false });
  };

  if (!hydrated) return <Loading />;

  return (
    <main>
      <PageHeader
        title="Progressie"
        action={
          <Link href="/profiel" className="rounded-full bg-surface-2 p-2.5 text-soft" aria-label="Profiel en instellingen">
            <Settings className="h-5 w-5" />
          </Link>
        }
      />
      <div className="px-4">
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-surface-2 p-1" role="tablist">
          {(
            [
              ["training", "Training"],
              ["herstel", "Herstel"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={section === id}
              onClick={() => setTab(id === "herstel" ? "herstel" : "overload")}
              className={`rounded-lg py-2 text-[13px] font-semibold transition ${section === id ? "bg-lime text-black" : "text-muted"}`}
            >
              {label}
            </button>
          ))}
        </div>

        {section === "training" && (
          <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4">
            {(
              [
                ["overload", "Voorstellen", TrendingUp],
                ["grafiek", "Grafieken", ChartLine],
                ["records", "Records", Trophy],
                ["historie", "Historie", History],
              ] as const
            ).map(([id, label, Icon]) => (
              <button key={id} className="chip" data-active={tab === id} onClick={() => setTab(id)}>
                <Icon className="h-3.5 w-3.5" /> {label}
              </button>
            ))}
          </div>
        )}

        {section === "herstel" ? (
          <RecoveryPanel />
        ) : state.history.length === 0 ? (
          <div className="card mt-6 p-6 text-center">
            <ChartLine className="mx-auto h-10 w-10 text-lime" />
            <p className="mt-3 font-semibold">Nog geen trainingen</p>
            <p className="mt-1 text-sm text-muted">Rond je eerste training af om grafieken, records en historie te zien.</p>
            <Link href="/schemas" className="btn-primary mt-4">
              Kies een training
            </Link>
          </div>
        ) : tab === "overload" ? (
          <OverloadPanel />
        ) : tab === "grafiek" ? (
          <Charts key={params.get("ex") ?? "x"} initial={params.get("ex")} />
        ) : tab === "records" ? (
          <Records />
        ) : (
          <HistoryList />
        )}
      </div>
    </main>
  );
}

function Charts({ initial }: { initial: string | null }) {
  const { state } = useStore();
  const trained = useMemo(() => {
    const ids = new Set(state.history.flatMap((l) => l.exercises.map((e) => e.exerciseId)));
    return EXERCISES.filter((e) => ids.has(e.id));
  }, [state.history]);
  const [exId, setExId] = useState<string>(initial && trained.some((e) => e.id === initial) ? initial : trained[0]?.id ?? "");
  const ex = getExercise(exId);
  const defaultMetric: Metric = ex?.tracking === "time" ? "best" : ex?.tracking === "reps" ? "maxReps" : "e1rm";
  const [metric, setMetric] = useState<Metric | null>(null);
  const m = metric ?? defaultMetric;
  const sessions = useMemo(() => exerciseSessions(state.history, exId), [state.history, exId]);
  const weekly = useMemo(() => weeklyVolume(state.history, 8), [state.history]);

  const metrics: { id: Metric; label: string; unit: string }[] =
    ex?.tracking === "time"
      ? [{ id: "best", label: LOWER_IS_BETTER.has(exId) ? "Beste tijd" : "Langste tijd", unit: "s" }]
      : [
          ...(ex?.tracking === "weight" || sessions.some((s) => s.maxWeight > 0)
            ? ([
                { id: "e1rm", label: "Geschat 1RM", unit: "kg" },
                { id: "maxWeight", label: "Max gewicht", unit: "kg" },
                { id: "volume", label: "Volume", unit: "kg" },
              ] as const)
            : []),
          { id: "maxReps", label: "Max reps", unit: "reps" },
        ];
  const cur = metrics.find((x) => x.id === m) ?? metrics[0];
  const points = sessions.map((s) => ({ x: s.date, y: s[cur.id] }));
  const first = points[0]?.y ?? 0;
  const last = points[points.length - 1]?.y ?? 0;
  const diff = last - first;
  const better = LOWER_IS_BETTER.has(exId) ? diff < 0 : diff > 0;

  return (
    <div className="mt-4 space-y-4">
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-muted">Oefening</span>
        <select
          className="input"
          value={exId}
          onChange={(e) => {
            setExId(e.target.value);
            setMetric(null);
          }}
        >
          {trained.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name} ({GROUP_NAME[e.group]})
            </option>
          ))}
        </select>
      </label>

      {ex && (
        <section className="card p-4">
          <div className="no-scrollbar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1">
            {metrics.map((x) => (
              <button key={x.id} className="chip" data-active={cur.id === x.id} onClick={() => setMetric(x.id)}>
                {x.label}
              </button>
            ))}
          </div>
          <LineChart points={points} unit={cur.unit} invert={LOWER_IS_BETTER.has(exId)} />
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-surface-2 p-2">
              <div className="text-[10px] text-muted">Sessies</div>
              <div className="font-display text-xl font-bold">{sessions.length}</div>
            </div>
            <div className="rounded-xl bg-surface-2 p-2">
              <div className="text-[10px] text-muted">Start</div>
              <div className="font-display text-xl font-bold">{formatNumber(first)}</div>
            </div>
            <div className="rounded-xl bg-surface-2 p-2">
              <div className="text-[10px] text-muted">Verschil</div>
              <div className={`font-display text-xl font-bold ${diff === 0 ? "" : better ? "text-lime" : "text-danger"}`}>
                {diff > 0 ? "+" : ""}
                {formatNumber(diff)}
              </div>
            </div>
          </div>
          <Link href={`/bibliotheek/${ex.id}`} className="mt-3 block text-center text-xs font-semibold text-lime">
            Bekijk oefening & techniek
          </Link>
        </section>
      )}

      <section className="card p-4">
        <h2 className="mb-3 font-display text-lg font-bold uppercase italic">Volume per week (kg)</h2>
        <BarChart data={weekly.map((w) => ({ label: formatDate(w.week, { day: "numeric", month: "numeric" }), value: Math.round(w.volume) }))} unit="kg" />
      </section>
      <section className="card p-4">
        <h2 className="mb-3 font-display text-lg font-bold uppercase italic">Trainingen per week</h2>
        <BarChart data={weekly.map((w) => ({ label: formatDate(w.week, { day: "numeric", month: "numeric" }), value: w.count }))} />
      </section>
    </div>
  );
}

function Records() {
  const { state } = useStore();
  const [q, setQ] = useState("");
  const prs = useMemo(() => [...personalRecords(state.history).values()], [state.history]);
  const list = prs
    .filter((p) => !q || getExercise(p.exerciseId)?.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (getExercise(a.exerciseId)?.name ?? "").localeCompare(getExercise(b.exerciseId)?.name ?? ""));
  return (
    <div className="mt-4 space-y-3">
      <label className="relative block">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input className="input pl-9" placeholder="Zoek record…" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      <ul className="space-y-2">
        {list.map((p) => {
          const ex = getExercise(p.exerciseId);
          if (!ex) return null;
          return (
            <li key={p.exerciseId}>
              <Link href={`/voortgang?tab=grafiek&ex=${ex.id}`} className="card flex items-center gap-3 p-3">
                <ExerciseImage exercise={ex} className="h-14 w-14 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{ex.name}</div>
                  <div className="mt-1 flex flex-wrap gap-1.5 text-[11px]">
                    {p.bestTime && <Badge>{formatNumber(p.bestTime.seconds, 2)} s</Badge>}
                    {p.maxWeight && (
                      <Badge>
                        {formatNumber(p.maxWeight.weight)} kg × {p.maxWeight.reps}
                      </Badge>
                    )}
                    {p.bestE1rm && ex.tracking === "weight" && <Badge muted>1RM ≈ {Math.round(p.bestE1rm.value)} kg</Badge>}
                    {p.maxReps && ex.tracking === "reps" && <Badge>{p.maxReps.reps} reps</Badge>}
                  </div>
                </div>
                <Trophy className="h-5 w-5 text-lime" />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Badge({ children, muted }: { children: React.ReactNode; muted?: boolean }) {
  return <span className={`rounded-md px-1.5 py-0.5 font-bold ${muted ? "bg-surface-3 text-soft" : "bg-lime/15 text-lime"}`}>{children}</span>;
}

function HistoryList() {
  const { state, deleteLog } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const photos = useAllPhotos();
  const logs = [...state.history].sort((a, b) => b.startedAt - a.startedAt);
  return (
    <ul className="mt-4 space-y-2">
      {logs.map((l) => {
        const isOpen = open === l.id;
        return (
          <li key={l.id} className="card overflow-hidden">
            <button className="flex w-full items-center gap-3 p-3 text-left" onClick={() => setOpen(isOpen ? null : l.id)}>
              <div className="w-12 shrink-0 rounded-xl bg-surface-2 py-1.5 text-center">
                <div className="text-[10px] font-bold uppercase text-lime">{formatDate(l.startedAt, { month: "short" })}</div>
                <div className="font-display text-xl font-bold leading-none">{new Date(l.startedAt).getDate()}</div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">{l.name}</div>
                <div className="flex gap-3 text-xs text-muted">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {formatDuration((l.finishedAt - l.startedAt) / 1000)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Dumbbell className="h-3 w-3" /> {logSetCount(l)} sets
                  </span>
                  <span>{formatNumber(logVolume(l), 0)} kg</span>
                  {photos.some((p) => p.workoutId === l.id) && (
                    <span className="flex items-center gap-1 text-lime" aria-label="Met foto's">
                      <Camera className="h-3 w-3" /> {photos.filter((p) => p.workoutId === l.id).length}
                    </span>
                  )}
                </div>
              </div>
              <ChevronDown className={`h-5 w-5 text-muted transition ${isOpen ? "rotate-180" : ""}`} />
            </button>
            {isOpen && (
              <div className="border-t border-line px-3 pb-3">
                {l.exercises.map((e, i) => {
                  const ex = getExercise(e.exerciseId);
                  return (
                    <div key={i} className="flex items-center gap-3 border-b border-line py-2 last:border-0">
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold">{ex?.name}</div>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {e.sets.map((s, j) => (
                            <span key={j} className="rounded-md bg-surface-2 px-2 py-0.5 text-xs text-soft">
                              {ex?.tracking === "time" ? `${formatNumber(s.reps, 2)}s` : s.weight > 0 ? `${formatNumber(s.weight)}kg × ${s.reps}` : `${s.reps} reps`}
                              {typeof s.rir === "number" ? ` @RIR ${s.rir}` : ""}
                            </span>
                          ))}
                        </div>
                      </div>
                      <ExercisePhoto workoutId={l.id} exerciseId={e.exerciseId} title={ex?.name ?? "Oefening"} variant="inline" />
                    </div>
                  );
                })}
                {l.note && <p className="mt-2 rounded-lg bg-surface-2 p-2 text-sm italic text-soft">{l.note}</p>}
                <div className="mt-2 flex items-center justify-between text-xs text-muted">
                  <span>{formatDate(l.startedAt, { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}</span>
                  <button
                    className="flex items-center gap-1 rounded-lg px-2 py-1 font-semibold text-danger"
                    onClick={() => window.confirm("Deze training uit je historie verwijderen?") && deleteLog(l.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Verwijderen
                  </button>
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Progress />
    </Suspense>
  );
}
