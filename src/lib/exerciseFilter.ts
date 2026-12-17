import type { Category, Exercise, Gear, GroupId, Level } from "./types";
import { GROUP_NAME, MUSCLE_NAME, GEAR_NAME } from "./exercises";

export interface ExFilter {
  q: string;
  cat: Category | "all";
  group: GroupId | "all";
  gear: Gear | "all";
  level: Level | "all";
  fav: boolean;
}

export const EMPTY_FILTER: ExFilter = { q: "", cat: "all", group: "all", gear: "all", level: "all", fav: false };

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const index = new Map<string, string>();
function haystack(e: Exercise) {
  let h = index.get(e.id);
  if (!h) {
    h = norm(
      [
        e.name,
        GROUP_NAME[e.group],
        ...e.primary.map((m) => MUSCLE_NAME[m]),
        ...e.secondary.map((m) => MUSCLE_NAME[m]),
        ...e.equipment,
        ...e.gear.map((g) => GEAR_NAME[g]),
      ].join(" ")
    );
    index.set(e.id, h);
  }
  return h;
}

export function filterExercises(list: Exercise[], f: ExFilter, favorites: string[]): Exercise[] {
  const words = norm(f.q.trim()).split(/\s+/).filter(Boolean);
  return list.filter(
    (e) =>
      (f.cat === "all" || e.category === f.cat) &&
      (f.group === "all" || e.group === f.group) &&
      (f.gear === "all" || e.gear.includes(f.gear)) &&
      (f.level === "all" || e.level === f.level) &&
      (!f.fav || favorites.includes(e.id)) &&
      (!words.length || words.every((w) => haystack(e).includes(w)))
  );
}

export function activeFilterCount(f: ExFilter) {
  return (f.gear !== "all" ? 1 : 0) + (f.level !== "all" ? 1 : 0);
}
