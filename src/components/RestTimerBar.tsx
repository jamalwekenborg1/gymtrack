"use client";

import { useEffect, useRef, useState } from "react";
import { Timer, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { formatClock } from "@/lib/utils";

let audioCtx: AudioContext | null = null;

function unlockAudio() {
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx?.state === "suspended") audioCtx.resume();
  } catch {}
}

function beep() {
  if (!audioCtx) return;
  const t0 = audioCtx.currentTime;
  [0, 0.25, 0.5].forEach((d, i) => {
    const o = audioCtx!.createOscillator();
    const g = audioCtx!.createGain();
    o.type = "sine";
    o.frequency.value = i === 2 ? 1320 : 880;
    g.gain.setValueAtTime(0.0001, t0 + d);
    g.gain.exponentialRampToValueAtTime(0.35, t0 + d + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.2);
    o.connect(g).connect(audioCtx!.destination);
    o.start(t0 + d);
    o.stop(t0 + d + 0.22);
  });
}

export default function RestTimerBar() {
  const { state, adjustRest, stopRest } = useStore();
  const rest = state.rest;
  const [now, setNow] = useState(() => Date.now());
  const [finished, setFinished] = useState(false);
  const firedFor = useRef<number | null>(null);

  useEffect(() => {
    window.addEventListener("pointerdown", unlockAudio);
    return () => window.removeEventListener("pointerdown", unlockAudio);
  }, []);

  useEffect(() => {
    if (!rest) return;
    setFinished(false);
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [rest]);

  useEffect(() => {
    if (!rest) return;
    if (now >= rest.endsAt && firedFor.current !== rest.endsAt) {
      firedFor.current = rest.endsAt;
      if (state.profile.sound) beep();
      if (state.profile.vibration && "vibrate" in navigator) navigator.vibrate?.([200, 100, 200, 100, 300]);
      setFinished(true);
    }
  }, [now, rest, state.profile.sound, state.profile.vibration]);

  // Na afloop nog even tonen en dan automatisch sluiten
  useEffect(() => {
    if (!finished) return;
    const t = setTimeout(() => {
      stopRest();
      setFinished(false);
    }, 2500);
    return () => clearTimeout(t);
  }, [finished, stopRest]);

  if (!rest) return null;
  const remaining = Math.max(0, (rest.endsAt - now) / 1000);
  const pct = Math.min(100, Math.max(0, (remaining / rest.duration) * 100));

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[68px] z-50 px-3 safe-bottom">
      <div
        className={`pointer-events-auto mx-auto max-w-md overflow-hidden rounded-2xl border bg-surface-2/95 shadow-2xl backdrop-blur animate-slide-up ${
          finished ? "border-lime glow-lime" : "border-line"
        }`}
        role="timer"
        aria-live="polite"
      >
        <div className="h-1 bg-surface-3">
          <div className="h-full bg-lime transition-[width] duration-200 ease-linear" style={{ width: `${pct}%` }} />
        </div>
        <div className="flex items-center gap-2 p-2.5">
          <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${finished ? "bg-lime text-black" : "bg-lime/15 text-lime"}`}>
            <Timer className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[11px] font-semibold uppercase tracking-wider text-muted">
              {finished ? "Rust voorbij – volgende set!" : rest.label ? `Rust · ${rest.label}` : "Rusttimer"}
            </div>
            <div data-testid="rest-remaining" className="font-display text-2xl font-bold tabular-nums leading-none">
              {formatClock(remaining)}
            </div>
          </div>
          <button onClick={() => adjustRest(-15)} className="rounded-lg bg-surface-3 px-2.5 py-2 text-sm font-bold active:scale-95" aria-label="15 seconden minder">
            −15
          </button>
          <button onClick={() => adjustRest(15)} className="rounded-lg bg-surface-3 px-2.5 py-2 text-sm font-bold active:scale-95" aria-label="15 seconden meer">
            +15
          </button>
          <button onClick={stopRest} className="rounded-lg bg-lime px-2.5 py-2 text-black active:scale-95" aria-label="Rust overslaan">
            <X className="h-4 w-4" strokeWidth={3} />
          </button>
        </div>
      </div>
    </div>
  );
}
