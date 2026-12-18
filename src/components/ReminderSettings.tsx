"use client";

import { useEffect, useState } from "react";
import { Bell, CalendarPlus, Dumbbell, Moon, Sun } from "lucide-react";
import { useStore } from "@/lib/store";
import { notificationPermission, requestPermission, showNotification, type PermissionState } from "@/lib/notify";
import { remindersBetween, weekdaysLabel } from "@/lib/reminders";
import { buildIcs } from "@/lib/ics";
import { BASE } from "@/lib/basePath";
import type { ReminderSettings as RS } from "@/lib/types";

export default function ReminderSettings() {
  const { state, updateProfile, getProgram } = useStore();
  const r = state.profile.reminders;
  const [perm, setPerm] = useState<PermissionState>("default");
  const [standalone, setStandalone] = useState(false);
  const [ios, setIos] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const ctx = { ...state, getProgram };

  useEffect(() => {
    setPerm(notificationPermission());
    setStandalone(window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true);
    setIos(/iPhone|iPad|iPod/.test(navigator.userAgent));
    if (window.location.hash === "#meldingen") setTimeout(() => document.getElementById("meldingen")?.scrollIntoView({ behavior: "smooth" }), 50);
  }, []);

  const set = async (patch: Partial<RS>) => {
    updateProfile({ reminders: { ...r, ...patch } });
    // Bij het aanzetten meteen toestemming vragen
    if (Object.values(patch).includes(true) && notificationPermission() === "default") setPerm(await requestPermission());
  };

  const flash = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(null), 3000);
  };

  const next = remindersBetween(ctx, Date.now(), Date.now() + 7 * 86_400_000)[0];
  const days = weekdaysLabel(ctx);

  const downloadIcs = () => {
    const url = `${window.location.origin}${BASE}/`;
    const blob = new Blob([buildIcs(ctx, url)], { type: "text/calendar;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "gymtrack-herinneringen.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };

  return (
    <section id="meldingen" className="card scroll-mt-24 p-4">
      <h2 className="mb-1 flex items-center gap-2 font-display text-lg font-bold uppercase italic">
        <Bell className="h-5 w-5 text-lime" /> Meldingen
      </h2>

      {perm === "unsupported" ? (
        <p className="mb-2 text-sm text-soft">
          {ios && !standalone
            ? "Op iPhone werken meldingen alleen als GymTrack op je beginscherm staat (Deel → Zet op beginscherm). Open de app daarna vanaf het beginscherm."
            : "Deze browser ondersteunt geen meldingen. Gebruik de agenda-optie hieronder."}
        </p>
      ) : perm === "denied" ? (
        <p className="mb-2 text-sm text-danger">Meldingen zijn geblokkeerd. Sta ze toe in de instellingen van je browser of telefoon voor deze site.</p>
      ) : perm === "default" ? (
        <button className="btn-primary mb-2 mt-2 w-full text-sm" onClick={async () => setPerm(await requestPermission())}>
          <Bell className="h-4 w-4" /> Meldingen toestaan
        </button>
      ) : (
        <p className="mb-1 text-xs text-lime" data-testid="perm-granted">
          ✓ Meldingen toegestaan
        </p>
      )}

      <Row
        icon={<Dumbbell className="h-4 w-4" />}
        label="Trainingsdagen"
        sub={days ? `${days}${state.plan.some(Boolean) ? " · uit je planning" : " · uit je profiel"}` : "Geen trainingsdagen ingesteld"}
        on={r.training}
        time={r.trainingTime}
        onToggle={(v) => set({ training: v })}
        onTime={(t) => set({ trainingTime: t })}
      />
      <Row
        icon={<Moon className="h-4 w-4" />}
        label="Bedtijd"
        sub="Herinnering om je slaaptimer te starten"
        on={r.sleep}
        time={r.sleepTime}
        onToggle={(v) => set({ sleep: v })}
        onTime={(t) => set({ sleepTime: t })}
      />
      <Row
        icon={<Sun className="h-4 w-4" />}
        label="Wakker worden"
        sub="Alleen als je slaaptimer dan nog loopt"
        on={r.wake}
        time={r.wakeTime}
        onToggle={(v) => set({ wake: v })}
        onTime={(t) => set({ wakeTime: t })}
      />

      {(r.training || r.sleep || r.wake) && (
        <p className="mt-3 text-xs text-muted" data-testid="next-reminder">
          {next
            ? `Volgende: ${next.title} · ${new Date(next.at).toLocaleString("nl-NL", {
                weekday: "short",
                hour: "2-digit",
                minute: "2-digit",
              })}`
            : "Geen herinneringen in de komende 7 dagen."}
        </p>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          className="btn-ghost text-sm"
          disabled={perm !== "granted"}
          onClick={async () =>
            flash(
              (await showNotification({ id: "test", title: "GymTrack", body: "Meldingen werken.", url: "/profiel" }))
                ? "Testmelding verstuurd"
                : "Testmelding mislukt"
            )
          }
        >
          Testmelding
        </button>
        <button className="btn-ghost text-sm" disabled={!r.training && !r.sleep} onClick={downloadIcs}>
          <CalendarPlus className="h-4 w-4" /> In agenda
        </button>
      </div>
      {msg && <p className="mt-2 text-center text-xs text-lime">{msg}</p>}
      <p className="mt-3 text-[11px] leading-relaxed text-muted">
        Meldingen komen zolang GymTrack open is of op de achtergrond draait. Wil je ze ook als de app volledig gesloten is, zet ze dan met &quot;In
        agenda&quot; in de agenda van je telefoon: die stuurt de herinneringen betrouwbaar. Voer dit opnieuw uit na het wijzigen van tijden of planning.
      </p>
    </section>
  );
}

function Row({
  icon,
  label,
  sub,
  on,
  time,
  onToggle,
  onTime,
}: {
  icon: React.ReactNode;
  label: string;
  sub: string;
  on: boolean;
  time: string;
  onToggle: (v: boolean) => void;
  onTime: (t: string) => void;
}) {
  return (
    <div className="mt-3 flex items-center gap-3 border-t border-line pt-3">
      <span className="text-muted">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{label}</span>
        <span className="block text-xs leading-snug text-muted">{sub}</span>
      </span>
      {on && (
        <input
          type="time"
          className="rounded-lg border border-line bg-surface-2 px-2 py-1.5 text-sm outline-none focus:border-lime"
          value={time}
          onChange={(e) => e.target.value && onTime(e.target.value)}
          aria-label={`Tijd ${label}`}
        />
      )}
      <button onClick={() => onToggle(!on)} role="switch" aria-checked={on} aria-label={`Melding ${label}`} className={`relative h-7 w-12 shrink-0 rounded-full transition ${on ? "bg-lime" : "bg-surface-3"}`}>
        <span className={`absolute top-1 h-5 w-5 rounded-full shadow transition-all ${on ? "left-6 bg-black" : "left-1 bg-white"}`} />
      </button>
    </div>
  );
}
