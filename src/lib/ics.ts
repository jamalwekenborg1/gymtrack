import type { Program } from "./types";
import { trainingWeekdays, atTime } from "./reminders";
import type { AppState } from "./types";

const BYDAY = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];
const pad = (n: number) => String(n).padStart(2, "0");
/** Lokale ("zwevende") tijd: de agenda gebruikt de tijdzone van de telefoon */
const local = (ts: number) => {
  const d = new Date(ts);
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
};
const utc = (ts: number) => new Date(ts).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

/** Regels langer dan 75 tekens vouwen (RFC 5545). */
function fold(line: string) {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 60) {
    out.push(rest.slice(0, 60));
    rest = " " + rest.slice(60);
  }
  out.push(rest);
  return out.join("\r\n");
}

/** Eerstvolgende datum (vanaf vandaag) met deze weekdag (0 = maandag). */
function nextWeekday(weekday: number) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  while ((d.getDay() + 6) % 7 !== weekday) d.setDate(d.getDate() + 1);
  return d;
}

type Ctx = Pick<AppState, "profile" | "plan" | "history" | "sleepStart"> & { getProgram: (id: string | null | undefined) => Program | undefined };

/**
 * Agendabestand met terugkerende afspraken + meldingen voor trainingsdagen en bedtijd.
 * Zo krijg je ook meldingen als GymTrack gesloten is (de agenda van je telefoon verstuurt ze).
 */
export function buildIcs(ctx: Ctx, appUrl: string): string {
  const r = ctx.profile.reminders;
  const now = utc(Date.now());
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//GymTrack//Herinneringen//NL", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:GymTrack"];
  const event = (uid: string, start: number, minutes: number, rrule: string, summary: string, desc: string) => {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${uid}@gymtrack`,
      `DTSTAMP:${now}`,
      `DTSTART:${local(start)}`,
      `DURATION:PT${minutes}M`,
      `RRULE:${rrule}`,
      `SUMMARY:${esc(summary)}`,
      `DESCRIPTION:${esc(desc)}`,
      `URL:${appUrl}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${esc(summary)}`,
      "TRIGGER:PT0M",
      "END:VALARM",
      "END:VEVENT"
    );
  };
  if (r.training) {
    for (const t of trainingWeekdays(ctx)) {
      const n = t.day?.exercises.length ?? 0;
      const minutes = n ? Math.max(30, Math.round((t.day!.exercises.reduce((a, e) => a + e.sets * (45 + e.rest), 0) + 300) / 60 / 5) * 5) : 60;
      event(
        `training-${BYDAY[t.weekday]}`,
        atTime(nextWeekday(t.weekday), r.trainingTime),
        minutes,
        `FREQ=WEEKLY;BYDAY=${BYDAY[t.weekday]}`,
        t.day ? `Training: ${t.day.name}` : "Training",
        `${n ? `${n} oefeningen. ` : ""}Open GymTrack om te starten: ${appUrl}`
      );
    }
  }
  if (r.sleep) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    event("sleep", atTime(d, r.sleepTime), 15, "FREQ=DAILY", "Tijd om te gaan slapen", `Start je slaaptimer in GymTrack: ${appUrl}`);
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}
