"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Moon, Sun, Pencil, Trash2, Plus, ChevronRight } from "lucide-react";
import Sheet from "./Sheet";
import { useStore } from "@/lib/store";
import {
  CHECKIN_FIELDS,
  adviceFor,
  checkinOn,
  dateKey,
  formatHours,
  keyToDate,
  periodStats,
  recoveryScore,
  sleepHoursOn,
  type CheckinKey,
} from "@/lib/recovery";
import { formatDate, formatNumber } from "@/lib/utils";
import type { Checkin, SleepEntry } from "@/lib/types";

const pad = (n: number) => String(n).padStart(2, "0");
function toLocalInput(ts: number) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
const fromLocalInput = (v: string) => (v ? new Date(v).getTime() : NaN);
const clock = (ts: number) => new Date(ts).toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" });

function elapsedText(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 3600)}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}

export default function RecoveryPanel() {
  const { state, startSleep, endSleep, cancelSleep, saveSleep, deleteSleep, saveCheckin } = useStore();
  const [now, setNow] = useState(() => Date.now());
  const [editing, setEditing] = useState<SleepEntry | "nieuw" | "start" | null>(null);
  const [checkinFor, setCheckinFor] = useState<string | null>(null);
  const [period, setPeriod] = useState<7 | 30>(7);

  // Verstreken tijd wordt altijd berekend uit de opgeslagen starttijd, dus ook na afsluiten van de app correct
  useEffect(() => {
    if (!state.sleepStart) return;
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [state.sleepStart]);

  const today = dateKey();
  const rec = useMemo(() => recoveryScore(state), [state]);
  const advice = rec ? adviceFor(rec.score) : null;
  const stats = useMemo(() => periodStats(state, period), [state, period]);
  const todayCheckin = checkinOn(state.checkins, today);
  const lastNight = sleepHoursOn(state.sleep, today);
  const recent = [...state.sleep].sort((a, b) => b.end - a.end).slice(0, 10);

  return (
    <div className="mt-4 space-y-5">
      {/* Slaaptimer */}
      <section className="card p-4">
        {state.sleepStart ? (
          <>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted">Slaaptimer loopt</div>
            <div className="mt-1 font-display text-5xl font-bold tabular-nums" data-testid="sleep-elapsed">
              {elapsedText(now - state.sleepStart)}
            </div>
            <div className="text-sm text-muted">Gaan slapen om {clock(state.sleepStart)}</div>
            <button
              className="btn-primary mt-4 w-full py-3.5"
              onClick={() => {
                endSleep();
                setCheckinFor(today);
              }}
            >
              <Sun className="h-5 w-5" /> Ik ben wakker
            </button>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button className="btn-ghost text-sm" onClick={() => setEditing("start")}>
                <Pencil className="h-4 w-4" /> Starttijd
              </button>
              <button className="btn-ghost text-sm" onClick={() => window.confirm("Slaaptimer stoppen zonder op te slaan?") && cancelSleep()}>
                Annuleren
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-muted">Afgelopen nacht</div>
                <div className="mt-1 text-2xl font-bold">{lastNight !== null ? formatHours(lastNight) : "Niet geregistreerd"}</div>
              </div>
              <button className="rounded-full bg-surface-2 p-2.5 text-soft" onClick={() => setEditing("nieuw")} aria-label="Slaap handmatig toevoegen">
                <Plus className="h-5 w-5" />
              </button>
            </div>
            <button className="btn-primary mt-4 w-full py-3.5" onClick={() => startSleep()}>
              <Moon className="h-5 w-5" /> Ik ga slapen
            </button>
            <Link href="/profiel#meldingen" className="mt-3 block text-center text-xs font-semibold text-lime">
              {state.profile.reminders.sleep ? `Bedtijdmelding om ${state.profile.reminders.sleepTime}` : "Bedtijdmelding instellen"}
            </Link>
          </>
        )}
      </section>

      {/* Herstelscore */}
      <section className="card p-4">
        <div className="flex items-center gap-4">
          <ScoreRing score={rec?.score ?? null} />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted">Herstelscore vandaag</div>
            <div className="mt-0.5 text-lg font-bold">{advice ? advice.title : "Nog geen gegevens"}</div>
            <p className="text-sm text-soft">{advice ? advice.text : "Registreer je slaap en vul de check-in in om je herstel te berekenen."}</p>
          </div>
        </div>
        {advice && advice.workoutIds.length > 0 && (
          <div className="mt-3 space-y-2">
            {advice.workoutIds.map((id) => (
              <WorkoutLink key={id} id={id} />
            ))}
          </div>
        )}
        {rec && (
          <ul className="mt-4 space-y-1.5 border-t border-line pt-3">
            {rec.parts.map((p) => (
              <li key={p.key} className="flex items-center gap-3 text-xs">
                <span className="w-24 shrink-0 text-muted">{p.label}</span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-3">
                  <span className="block h-full rounded-full bg-lime" style={{ width: `${p.value}%` }} />
                </span>
                <span className="w-8 text-right tabular-nums text-soft">{Math.round(p.value)}</span>
              </li>
            ))}
            {rec.loadPenalty > 0 && (
              <li className="flex justify-between text-xs text-muted">
                <span>Recente trainingsdagen</span>
                <span className="tabular-nums">−{rec.loadPenalty}</span>
              </li>
            )}
          </ul>
        )}
        <p className="mt-3 text-[11px] text-muted">Indicatief, op basis van je eigen invoer. Geen medisch advies.</p>
      </section>

      {/* Check-in */}
      <section className="card p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Check-in vandaag</h2>
          <button className="text-sm font-semibold text-lime" onClick={() => setCheckinFor(today)}>
            {todayCheckin ? "Aanpassen" : "Invullen"}
          </button>
        </div>
        {todayCheckin ? (
          <ul className="mt-3 grid grid-cols-5 gap-1 text-center">
            {CHECKIN_FIELDS.map((f) => (
              <li key={f.key} className="rounded-xl bg-surface-2 px-1 py-2">
                <div className="text-lg font-bold">{todayCheckin[f.key] ?? "–"}</div>
                <div className="truncate text-[10px] text-muted">{f.label}</div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted">Slaapkwaliteit, spierpijn, stress, energie en vermoeidheid, elk op een schaal van 1 tot 5.</p>
        )}
      </section>

      {/* Statistieken */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Statistieken</h2>
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-surface-2 p-0.5">
            {([7, 30] as const).map((p) => (
              <button
                key={p}
                className={`rounded-md px-3 py-1 text-xs font-semibold ${period === p ? "bg-lime text-black" : "text-muted"}`}
                onClick={() => setPeriod(p)}
                aria-pressed={period === p}
              >
                {p === 7 ? "Week" : "Maand"}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Tile label="Gem. slaap" value={stats.avgSleep !== null ? formatHours(stats.avgSleep) : "–"} />
          <Tile label="Gem. herstelscore" value={stats.avgScore !== null ? String(Math.round(stats.avgScore)) : "–"} />
          <Tile label="Gem. slaapkwaliteit" value={stats.avgQuality !== null ? `${formatNumber(stats.avgQuality)} / 5` : "–"} />
          <Tile label="Nachten · check-ins" value={`${stats.nights} · ${stats.checkins}`} />
        </div>
        <div className="card mt-2 p-4">
          <div className="mb-2 text-xs text-muted">Slaap per nacht (uren) · lijn = 8 uur</div>
          <DayBars data={stats.series.map((s) => ({ key: s.key, value: s.hours }))} max={Math.max(10, ...stats.series.map((s) => s.hours ?? 0))} line={8} />
          <div className="mb-2 mt-5 text-xs text-muted">Herstelscore per dag</div>
          <DayBars data={stats.series.map((s) => ({ key: s.key, value: s.score }))} max={100} />
        </div>
      </section>

      {/* Slaaplog */}
      {recent.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-muted">Slaaplog</h2>
          <ul className="space-y-2">
            {recent.map((e) => (
              <li key={e.id} className="card flex items-center gap-3 p-3">
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">{formatHours((e.end - e.start) / 3_600_000)}</div>
                  <div className="text-xs text-muted">
                    {formatDate(e.start, { weekday: "short", day: "numeric", month: "short" })} {clock(e.start)} – {clock(e.end)}
                  </div>
                </div>
                <button className="rounded-lg p-2 text-muted" onClick={() => setEditing(e)} aria-label="Slaap aanpassen">
                  <Pencil className="h-4 w-4" />
                </button>
                <button className="rounded-lg p-2 text-danger" onClick={() => window.confirm("Deze slaapregistratie verwijderen?") && deleteSleep(e.id)} aria-label="Slaap verwijderen">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <SleepEditor
        value={editing}
        sleepStart={state.sleepStart}
        onClose={() => setEditing(null)}
        onSave={(entry) => {
          saveSleep(entry);
          setEditing(null);
        }}
        onSaveStart={(ts) => {
          // starttijd corrigeren: de timer loopt verder vanaf de nieuwe starttijd
          startSleep(ts);
          setEditing(null);
        }}
      />
      <CheckinSheet
        date={checkinFor}
        initial={checkinFor ? checkinOn(state.checkins, checkinFor) : undefined}
        onClose={() => setCheckinFor(null)}
        onSave={(c) => {
          saveCheckin(c);
          setCheckinFor(null);
        }}
      />
    </div>
  );
}

function ScoreRing({ score }: { score: number | null }) {
  const R = 30;
  const C = 2 * Math.PI * R;
  return (
    <div className="relative h-[76px] w-[76px] shrink-0" data-testid="recovery-score">
      <svg viewBox="0 0 76 76" className="h-full w-full -rotate-90">
        <circle cx="38" cy="38" r={R} stroke="#25252a" strokeWidth="7" fill="none" />
        {score !== null && (
          <circle cx="38" cy="38" r={R} stroke="#c8ff2e" strokeWidth="7" fill="none" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - score / 100)} />
        )}
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold">{score ?? "–"}</span>
    </div>
  );
}

function WorkoutLink({ id }: { id: string }) {
  const { getProgram } = useStore();
  const p = getProgram(id);
  if (!p) return null;
  return (
    <Link href={`/schemas/bekijk?id=${p.id}`} className="flex items-center gap-3 rounded-xl bg-surface-2 p-3">
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{p.name}</span>
        <span className="block text-xs text-muted">Aanbevolen bij dit herstel{p.duration ? ` · ±${p.duration} min` : ""}</span>
      </span>
      <ChevronRight className="h-4 w-4 text-muted" />
    </Link>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-3">
      <div className="text-[11px] text-muted">{label}</div>
      <div className="mt-0.5 text-lg font-bold">{value}</div>
    </div>
  );
}

function DayBars({ data, max, line }: { data: { key: string; value: number | null }[]; max: number; line?: number }) {
  const dense = data.length > 10;
  return (
    <div>
      <div className="relative flex h-28 items-end gap-[3px]">
        {data.map((d, i) => (
          <div key={d.key} className="flex h-full flex-1 flex-col justify-end" title={d.value !== null ? `${d.key}: ${formatNumber(d.value)}` : `${d.key}: geen gegevens`}>
            <div
              className={`w-full rounded-t-[3px] ${d.value === null ? "bg-surface-3" : i === data.length - 1 ? "bg-lime" : "bg-lime/45"}`}
              style={{ height: d.value === null ? "2px" : `${Math.max(3, (d.value / max) * 100)}%` }}
            />
          </div>
        ))}
        {line !== undefined && (
          <div className="pointer-events-none absolute inset-x-0 border-t border-dashed border-soft/40" style={{ bottom: `${(line / max) * 100}%` }} />
        )}
      </div>
      <div className="mt-1 flex gap-[3px]">
        {data.map((d, i) => (
          <span key={d.key} className="flex-1 text-center text-[9px] text-muted">
            {!dense || i % 5 === 0 || i === data.length - 1
              ? dense
                ? keyToDate(d.key).getDate()
                : keyToDate(d.key).toLocaleDateString("nl-NL", { weekday: "short" }).slice(0, 2)
              : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

function SleepEditor({
  value,
  sleepStart,
  onClose,
  onSave,
  onSaveStart,
}: {
  value: SleepEntry | "nieuw" | "start" | null;
  sleepStart: number | null;
  onClose: () => void;
  onSave: (e: SleepEntry) => void;
  onSaveStart: (ts: number) => void;
}) {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    setErr(null);
    if (!value) return;
    if (value === "start") setStart(toLocalInput(sleepStart ?? Date.now()));
    else if (value === "nieuw") {
      const wake = new Date();
      wake.setHours(7, 0, 0, 0);
      if (wake.getTime() > Date.now()) wake.setDate(wake.getDate() - 1);
      setStart(toLocalInput(wake.getTime() - 8 * 3_600_000));
      setEnd(toLocalInput(wake.getTime()));
    } else {
      setStart(toLocalInput(value.start));
      setEnd(toLocalInput(value.end));
    }
  }, [value, sleepStart]);

  const onlyStart = value === "start";
  const save = () => {
    const s = fromLocalInput(start);
    const e = fromLocalInput(end);
    if (!Number.isFinite(s)) return setErr("Vul een geldige starttijd in.");
    if (s > Date.now()) return setErr("De starttijd ligt in de toekomst.");
    if (onlyStart) return onSaveStart(s);
    if (!Number.isFinite(e)) return setErr("Vul een geldige wektijd in.");
    if (e <= s) return setErr("De wektijd moet na de starttijd liggen.");
    if (e - s > 20 * 3_600_000) return setErr("Een slaapperiode kan niet langer dan 20 uur zijn.");
    if (e > Date.now() + 60_000) return setErr("De wektijd ligt in de toekomst.");
    onSave({ id: value && typeof value === "object" ? value.id : `s-${s}`, start: s, end: e });
  };

  return (
    <Sheet
      open={!!value}
      onClose={onClose}
      title={onlyStart ? "Starttijd aanpassen" : value === "nieuw" ? "Slaap toevoegen" : "Slaap aanpassen"}
      footer={
        <button className="btn-primary w-full" onClick={save}>
          Opslaan
        </button>
      }
    >
      <div className="space-y-3">
        {err && <div className="rounded-xl border border-danger/40 bg-danger/10 p-3 text-sm text-danger">{err}</div>}
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-muted">Gaan slapen</span>
          <input type="datetime-local" className="input" value={start} onChange={(e) => setStart(e.target.value)} aria-label="Gaan slapen" />
        </label>
        {!onlyStart && (
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-muted">Wakker geworden</span>
            <input type="datetime-local" className="input" value={end} onChange={(e) => setEnd(e.target.value)} aria-label="Wakker geworden" />
          </label>
        )}
        {!onlyStart && Number.isFinite(fromLocalInput(start)) && fromLocalInput(end) > fromLocalInput(start) && (
          <p className="text-sm text-soft">Duur: {formatHours((fromLocalInput(end) - fromLocalInput(start)) / 3_600_000)}</p>
        )}
      </div>
    </Sheet>
  );
}

function CheckinSheet({
  date,
  initial,
  onClose,
  onSave,
}: {
  date: string | null;
  initial?: Checkin;
  onClose: () => void;
  onSave: (c: Checkin) => void;
}) {
  const empty = { sleepQuality: null, soreness: null, stress: null, energy: null, fatigue: null } as Record<CheckinKey, number | null>;
  const [day, setDay] = useState(date ?? dateKey());
  const [vals, setVals] = useState<Record<CheckinKey, number | null>>(empty);
  const { state } = useStore();

  useEffect(() => {
    if (!date) return;
    setDay(date);
  }, [date]);
  useEffect(() => {
    const c = checkinOn(state.checkins, day);
    setVals(c ? { sleepQuality: c.sleepQuality, soreness: c.soreness, stress: c.stress, energy: c.energy, fatigue: c.fatigue } : empty);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day, date, initial]);

  const any = Object.values(vals).some((v) => v !== null);
  return (
    <Sheet
      open={!!date}
      onClose={onClose}
      title="Check-in"
      footer={
        <button className="btn-primary w-full" disabled={!any} onClick={() => onSave({ date: day, ...vals, updatedAt: Date.now() })}>
          Opslaan
        </button>
      }
    >
      <label className="mb-4 block">
        <span className="mb-1 block text-xs font-semibold text-muted">Datum</span>
        <input type="date" className="input" value={day} max={dateKey()} onChange={(e) => e.target.value && setDay(e.target.value)} aria-label="Datum check-in" />
      </label>
      <div className="space-y-4">
        {CHECKIN_FIELDS.map((f) => (
          <fieldset key={f.key}>
            <legend className="mb-1.5 text-sm font-semibold">{f.label}</legend>
            <div className="grid grid-cols-5 gap-1.5" role="radiogroup" aria-label={f.label}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  role="radio"
                  aria-checked={vals[f.key] === n}
                  aria-label={`${f.label} ${n}`}
                  onClick={() => setVals((v) => ({ ...v, [f.key]: v[f.key] === n ? null : n }))}
                  className={`h-11 rounded-xl border text-base font-bold ${vals[f.key] === n ? "border-lime bg-lime text-black" : "border-line bg-surface-2 text-soft"}`}
                >
                  {n}
                </button>
              ))}
            </div>
            <div className="mt-1 flex justify-between text-[11px] text-muted">
              <span>{f.low}</span>
              <span>{f.high}</span>
            </div>
          </fieldset>
        ))}
      </div>
    </Sheet>
  );
}
