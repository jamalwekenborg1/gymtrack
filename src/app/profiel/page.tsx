"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Target,
  Dumbbell,
  Flame,
  Zap,
  HeartPulse,
  Activity,
  Download,
  Upload,
  RotateCcw,
  Plus,
  Trash2,
  Smartphone,
  Minus,
  Check,
  Trophy,
  Volume2,
  Vibrate,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ReminderSettings from "@/components/ReminderSettings";
import Loading from "@/components/Loading";
import { useStore, STORAGE_KEY } from "@/lib/store";
import { EXERCISES, getExercise, LEVEL_NAME } from "@/lib/exercises";
import { LEVELS } from "@/lib/programs";
import { personalRecords, logVolume } from "@/lib/stats";
import { WEEKDAYS_SHORT, formatNumber, formatClock, uid, parseNum } from "@/lib/utils";
import type { Goal } from "@/lib/types";

const GOALS: { id: Goal; label: string; desc: string; icon: typeof Target; program: string }[] = [
  { id: "spiermassa", label: "Spiermassa", desc: "Hypertrofie, 8–12 reps", icon: Dumbbell, program: "ul-intermediate" },
  { id: "kracht", label: "Kracht", desc: "Zwaar, 3–6 reps", icon: Trophy, program: "fb-intermediate" },
  { id: "vetverlies", label: "Vetverlies", desc: "Kracht + conditie", icon: Flame, program: "fb-beginner" },
  { id: "voetbal", label: "Voetbal", desc: "Explosief & snel", icon: Zap, program: "voetbal-explosief" },
  { id: "conditie", label: "Conditie", desc: "Uithoudingsvermogen", icon: HeartPulse, program: "voetbal-conditie" },
  { id: "algemeen", label: "Algemeen fit", desc: "Gezond & sterk", icon: Activity, program: "fb-beginner" },
];

interface BIPEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
}

export default function ProfilePage() {
  const { state, hydrated, updateProfile, importState, resetAll, getProgram } = useStore();
  const [saved, setSaved] = useState(false);
  const [goalEx, setGoalEx] = useState("bench-press");
  const [goalKg, setGoalKg] = useState("");
  const [installEvt, setInstallEvt] = useState<BIPEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setInstalled(window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true);
    const h = (e: Event) => {
      e.preventDefault();
      setInstallEvt(e as BIPEvent);
    };
    window.addEventListener("beforeinstallprompt", h);
    const done = () => setInstalled(true);
    window.addEventListener("appinstalled", done);
    return () => {
      window.removeEventListener("beforeinstallprompt", h);
      window.removeEventListener("appinstalled", done);
    };
  }, []);

  const prs = useMemo(() => personalRecords(state.history), [state.history]);
  const totals = useMemo(
    () => ({
      workouts: state.history.length,
      volume: state.history.reduce((a, l) => a + logVolume(l), 0),
      minutes: state.history.reduce((a, l) => a + (l.finishedAt - l.startedAt) / 60000, 0),
    }),
    [state.history]
  );

  if (!hydrated) return <Loading />;
  const p = state.profile;

  const update = (patch: Partial<typeof p>) => {
    updateProfile(patch);
    setSaved(true);
    if (savedTimer.current) clearTimeout(savedTimer.current);
    savedTimer.current = setTimeout(() => setSaved(false), 1500);
  };

  const bmi = p.bodyweight && p.height ? p.bodyweight / Math.pow(p.height / 100, 2) : null;
  const suggested = getProgram(GOALS.find((g) => g.id === p.goal)?.program);

  const exportData = () => {
    const blob = new Blob([localStorage.getItem(STORAGE_KEY) ?? JSON.stringify(state)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `gymtrack-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const importData = async (f: File) => {
    try {
      const data = JSON.parse(await f.text());
      if (!data || typeof data !== "object" || !("profile" in data || "history" in data)) throw new Error();
      if (window.confirm("Huidige gegevens vervangen door deze back-up?")) {
        importState(data);
        alert("Back-up succesvol geïmporteerd.");
      }
    } catch {
      alert("Ongeldig back-upbestand.");
    }
  };

  return (
    <main>
      <PageHeader
        title="Profiel"
        back="/"
        action={
          saved ? (
            <span className="flex items-center gap-1 rounded-full bg-lime/15 px-3 py-1.5 text-xs font-bold text-lime animate-fade-in">
              <Check className="h-3.5 w-3.5" /> Opgeslagen
            </span>
          ) : null
        }
      />
      <div className="space-y-4 px-4">
        {/* Kop */}
        <section className="card flex items-center gap-4 p-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-lime font-display text-3xl font-bold text-black">
            {p.name ? p.name[0].toUpperCase() : "?"}
          </div>
          <label className="min-w-0 flex-1">
            <span className="block text-xs font-semibold text-muted">Naam</span>
            <input className="input mt-1" placeholder="Je naam" value={p.name} onChange={(e) => update({ name: e.target.value })} />
          </label>
        </section>

        <section className="grid grid-cols-3 gap-2 text-center">
          <div className="card p-3">
            <div className="font-display text-2xl font-bold">{totals.workouts}</div>
            <div className="text-[11px] text-muted">Trainingen</div>
          </div>
          <div className="card p-3">
            <div className="font-display text-2xl font-bold">{totals.volume >= 100000 ? `${Math.round(totals.volume / 1000)}k` : formatNumber(totals.volume, 0)}</div>
            <div className="text-[11px] text-muted">Totaal kg</div>
          </div>
          <div className="card p-3">
            <div className="font-display text-2xl font-bold">{Math.round(totals.minutes / 60)}u</div>
            <div className="text-[11px] text-muted">Trainingstijd</div>
          </div>
        </section>

        {/* Lichaam */}
        <section className="card p-4">
          <h2 className="mb-3 font-display text-lg font-bold uppercase italic">Lichaam</h2>
          <div className="grid grid-cols-3 gap-2">
            <NumField label="Leeftijd" suffix="jr" value={p.age} onChange={(v) => update({ age: v })} />
            <NumField label="Gewicht" suffix="kg" value={p.bodyweight} onChange={(v) => update({ bodyweight: v })} />
            <NumField label="Lengte" suffix="cm" value={p.height} onChange={(v) => update({ height: v })} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <NumField label="Streefgewicht" suffix="kg" value={p.bodyweightTarget} onChange={(v) => update({ bodyweightTarget: v })} />
            <div className="rounded-xl bg-surface-2 p-3">
              <div className="text-[11px] text-muted">BMI</div>
              <div className="font-display text-2xl font-bold">{bmi ? formatNumber(bmi) : "–"}</div>
            </div>
          </div>
          {p.bodyweight && p.bodyweightTarget ? (
            <p className="mt-2 text-xs text-muted">
              Nog {formatNumber(Math.abs(p.bodyweight - p.bodyweightTarget))} kg {p.bodyweight > p.bodyweightTarget ? "af" : "aan"} te komen tot je streefgewicht.
            </p>
          ) : null}
        </section>

        {/* Doel */}
        <section className="card p-4">
          <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold uppercase italic">
            <Target className="h-5 w-5 text-lime" /> Trainingsdoel
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {GOALS.map((g) => {
              const on = p.goal === g.id;
              return (
                <button
                  key={g.id}
                  onClick={() => update({ goal: g.id })}
                  className={`rounded-2xl border p-3 text-left transition ${on ? "border-lime bg-lime/10" : "border-line bg-surface-2"}`}
                  aria-pressed={on}
                >
                  <g.icon className={`h-5 w-5 ${on ? "text-lime" : "text-muted"}`} />
                  <div className="mt-2 font-semibold">{g.label}</div>
                  <div className="text-[11px] text-muted">{g.desc}</div>
                </button>
              );
            })}
          </div>
          {suggested && (
            <Link href={`/schemas/bekijk?id=${suggested.id}`} className="mt-3 flex items-center justify-between rounded-xl bg-surface-2 p-3 text-sm">
              <span className="text-muted">
                Aanbevolen: <b className="text-white">{suggested.name}</b>
              </span>
              <span className="font-semibold text-lime">Bekijk</span>
            </Link>
          )}

          <div className="mt-4">
            <div className="mb-2 text-xs font-semibold text-muted">Ervaringsniveau</div>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-surface-2 p-1">
              {LEVELS.map((l) => (
                <button key={l} onClick={() => update({ level: l })} className={`rounded-lg py-2 text-sm font-bold ${p.level === l ? "bg-lime text-black" : "text-muted"}`}>
                  {LEVEL_NAME[l]}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div>
              <div className="font-semibold">Weekdoel</div>
              <div className="text-xs text-muted">Trainingen per week</div>
            </div>
            <div className="flex items-center gap-3">
              <button className="rounded-lg bg-surface-2 p-2" onClick={() => update({ weeklyTarget: Math.max(1, p.weeklyTarget - 1) })} aria-label="Minder">
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-6 text-center font-display text-2xl font-bold">{p.weeklyTarget}</span>
              <button className="rounded-lg bg-surface-2 p-2 text-lime" onClick={() => update({ weeklyTarget: Math.min(7, p.weeklyTarget + 1) })} aria-label="Meer">
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="mt-4">
            <div className="mb-2 text-xs font-semibold text-muted">Voorkeur trainingsdagen</div>
            <div className="grid grid-cols-7 gap-1">
              {WEEKDAYS_SHORT.map((d, i) => {
                const on = p.trainingDays.includes(i);
                return (
                  <button
                    key={d}
                    onClick={() => update({ trainingDays: on ? p.trainingDays.filter((x) => x !== i) : [...p.trainingDays, i].sort() })}
                    className={`rounded-lg py-2 text-xs font-bold ${on ? "bg-lime text-black" : "bg-surface-2 text-muted"}`}
                    aria-pressed={on}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Krachtdoelen */}
        <section className="card p-4">
          <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold uppercase italic">
            <Trophy className="h-5 w-5 text-lime" /> Krachtdoelen
          </h2>
          <ul className="space-y-3">
            {p.strengthGoals.map((g) => {
              const ex = getExercise(g.exerciseId);
              const pr = prs.get(g.exerciseId);
              const cur = pr?.maxWeight?.weight ?? 0;
              const pct = Math.min(100, (cur / g.targetKg) * 100);
              return (
                <li key={g.id}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold">{ex?.name}</span>
                    <span className="flex items-center gap-2">
                      <span className={pct >= 100 ? "font-bold text-lime" : "text-muted"}>
                        {formatNumber(cur)} / {g.targetKg} kg
                      </span>
                      <button onClick={() => update({ strengthGoals: p.strengthGoals.filter((x) => x.id !== g.id) })} className="text-muted" aria-label="Doel verwijderen">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-3">
                    <div className="h-full rounded-full bg-lime transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  {pct >= 100 && <div className="mt-1 text-xs font-bold text-lime">🎉 Doel behaald!</div>}
                </li>
              );
            })}
          </ul>
          <div className="mt-4 grid grid-cols-[1fr_80px_auto] gap-2">
            <select className="input !px-2 text-sm" value={goalEx} onChange={(e) => setGoalEx(e.target.value)} aria-label="Oefening voor doel">
              {EXERCISES.filter((e) => e.tracking === "weight").map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
            <input className="input text-center text-sm" type="number" inputMode="decimal" placeholder="kg" value={goalKg} onChange={(e) => setGoalKg(e.target.value)} aria-label="Doelgewicht" />
            <button
              className="rounded-xl bg-lime px-3 text-black disabled:opacity-40"
              disabled={!parseNum(goalKg)}
              onClick={() => {
                const kg = parseNum(goalKg);
                if (!kg) return;
                update({ strengthGoals: [...p.strengthGoals.filter((g) => g.exerciseId !== goalEx), { id: uid(), exerciseId: goalEx, targetKg: kg }] });
                setGoalKg("");
              }}
              aria-label="Doel toevoegen"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>
        </section>

        {/* Instellingen */}
        <section className="card p-4">
          <h2 className="mb-3 font-display text-lg font-bold uppercase italic">Rusttimer</h2>
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold">Standaard rusttijd</div>
              <div className="text-xs text-muted">Voor vrije oefeningen</div>
            </div>
            <div className="flex items-center gap-3">
              <button className="rounded-lg bg-surface-2 p-2" onClick={() => update({ defaultRest: Math.max(15, p.defaultRest - 15) })} aria-label="Minder rust">
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-12 text-center font-display text-2xl font-bold tabular-nums">{formatClock(p.defaultRest)}</span>
              <button className="rounded-lg bg-surface-2 p-2 text-lime" onClick={() => update({ defaultRest: Math.min(600, p.defaultRest + 15) })} aria-label="Meer rust">
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
          <Toggle icon={<Volume2 className="h-4 w-4" />} label="Geluid bij einde rust" on={p.sound} onChange={(v) => update({ sound: v })} />
          <Toggle icon={<Vibrate className="h-4 w-4" />} label="Trillen bij einde rust" on={p.vibration} onChange={(v) => update({ vibration: v })} />
        </section>

        <ReminderSettings />

        {/* App */}
        <section className="card p-4">
          <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold uppercase italic">
            <Smartphone className="h-5 w-5 text-lime" /> App installeren
          </h2>
          {installed ? (
            <p className="text-sm text-lime">✓ GymTrack is geïnstalleerd op dit apparaat.</p>
          ) : installEvt ? (
            <button
              className="btn-primary w-full"
              onClick={async () => {
                await installEvt.prompt();
                await installEvt.userChoice;
                setInstallEvt(null);
              }}
            >
              <Download className="h-4 w-4" /> Installeer GymTrack
            </button>
          ) : (
            <div className="space-y-2 text-sm text-soft">
              <p>
                <b className="text-white">iPhone (Safari):</b> tik op Deel <span className="text-lime">⎋</span> → &quot;Zet op beginscherm&quot;.
              </p>
              <p>
                <b className="text-white">Android (Chrome):</b> menu ⋮ → &quot;App installeren&quot; of &quot;Toevoegen aan startscherm&quot;.
              </p>
            </div>
          )}
        </section>

        {/* Data */}
        <section className="card p-4">
          <h2 className="mb-1 font-display text-lg font-bold uppercase italic">Gegevens</h2>
          <p className="mb-3 text-xs text-muted">Alles wordt lokaal op dit apparaat opgeslagen. Maak regelmatig een back-up. Foto&apos;s bij oefeningen blijven op dit apparaat en zitten niet in de back-up.</p>
          <div className="grid grid-cols-2 gap-2">
            <button className="btn-ghost text-sm" onClick={exportData}>
              <Download className="h-4 w-4" /> Exporteren
            </button>
            <button className="btn-ghost text-sm" onClick={() => fileRef.current?.click()}>
              <Upload className="h-4 w-4" /> Importeren
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importData(f);
              e.target.value = "";
            }}
          />
          <button
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-danger/40 py-3 text-sm font-semibold text-danger"
            onClick={() => {
              if (window.confirm("Weet je het zeker? Al je trainingen, schema's, foto's en instellingen worden verwijderd.")) resetAll();
            }}
          >
            <RotateCcw className="h-4 w-4" /> Alle gegevens wissen
          </button>
        </section>
        <p className="pb-2 text-center text-xs text-muted">GymTrack v1.0</p>
      </div>
    </main>
  );
}

function NumField({ label, suffix, value, onChange }: { label: string; suffix: string; value: number | null; onChange: (v: number | null) => void }) {
  return (
    <label className="block rounded-xl bg-surface-2 p-3">
      <span className="block text-[11px] text-muted">{label}</span>
      <span className="flex items-baseline gap-1">
        <input
          type="number"
          inputMode="decimal"
          className="w-full min-w-0 bg-transparent font-display text-2xl font-bold outline-none"
          placeholder="–"
          value={value ?? ""}
          onChange={(e) => onChange(parseNum(e.target.value))}
        />
        <span className="text-xs text-muted">{suffix}</span>
      </span>
    </label>
  );
}

function Toggle({ icon, label, on, onChange }: { icon: React.ReactNode; label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button className="mt-4 flex w-full items-center justify-between" onClick={() => onChange(!on)} role="switch" aria-checked={on}>
      <span className="flex items-center gap-2 font-semibold">
        <span className="text-muted">{icon}</span> {label}
      </span>
      <span className={`relative h-7 w-12 rounded-full transition ${on ? "bg-lime" : "bg-surface-3"}`}>
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-6 !bg-black" : "left-1"}`} />
      </span>
    </button>
  );
}
