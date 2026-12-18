"use client";

import { useEffect, useRef } from "react";
import { useStore } from "@/lib/store";
import { remindersBetween, stillRelevant } from "@/lib/reminders";
import { notificationPermission, showNotification } from "@/lib/notify";

const SENT_KEY = "gymtrack:notified";
const CATCH_UP = 60 * 60 * 1000; // gemiste herinnering tot 1 uur later alsnog tonen bij openen
const HORIZON = 26 * 60 * 60 * 1000;

function sent(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(SENT_KEY) || "{}");
  } catch {
    return {};
  }
}
function markSent(id: string) {
  const s = sent();
  s[id] = Date.now();
  const cutoff = Date.now() - 4 * 86_400_000;
  for (const k of Object.keys(s)) if (s[k] < cutoff) delete s[k];
  localStorage.setItem(SENT_KEY, JSON.stringify(s));
}

/** Plant herinneringen in zolang de app (ook op de achtergrond) actief is. */
export default function ReminderScheduler() {
  const store = useStore();
  const { state, hydrated, getProgram } = store;
  const ctxRef = useRef({ ...state, getProgram });
  ctxRef.current = { ...state, getProgram };
  const r = state.profile.reminders;
  const any = r.training || r.sleep || r.wake;
  // Sleutel die verandert als de planning of instellingen veranderen
  const key = JSON.stringify([r, state.plan, state.profile.trainingDays, state.customPrograms.length]);

  useEffect(() => {
    if (!hydrated || !any || notificationPermission() !== "granted") return;
    let timers: ReturnType<typeof setTimeout>[] = [];

    const fire = (id: string) => {
      const ctx = ctxRef.current;
      const rem = remindersBetween(ctx, Date.now() - CATCH_UP, Date.now() + 60_000).find((x) => x.id === id);
      if (!rem || sent()[rem.id]) return;
      markSent(rem.id);
      if (stillRelevant(ctx, rem)) void showNotification(rem);
    };

    const schedule = () => {
      timers.forEach(clearTimeout);
      timers = [];
      const now = Date.now();
      const done = sent();
      for (const rem of remindersBetween(ctxRef.current, now - CATCH_UP, now + HORIZON)) {
        if (done[rem.id]) continue;
        timers.push(setTimeout(() => fire(rem.id), Math.max(0, rem.at - now)));
      }
    };

    schedule();
    const onVis = () => document.visibilityState === "visible" && schedule();
    document.addEventListener("visibilitychange", onVis);
    // Elk uur opnieuw plannen (houdt de horizon actueel bij lang open blijven)
    const hourly = setInterval(schedule, 60 * 60 * 1000);
    return () => {
      timers.forEach(clearTimeout);
      clearInterval(hourly);
      document.removeEventListener("visibilitychange", onVis);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, any, key]);

  return null;
}
