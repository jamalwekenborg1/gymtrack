import type { Program, Split, Level, ProgramCategory } from "./types";
import { day } from "./programHelpers";
import { WORKOUTS, EXTRA_PROGRAMS } from "./workouts";


export const SPLIT_NAME: Record<Split, string> = {
  ppl: "Push/Pull/Legs",
  "upper-lower": "Upper/Lower",
  "full-body": "Full Body",
  voetbal: "Voetbal",
  custom: "Eigen schema",
};

const BASE_PROGRAMS: Program[] = [
  // ─────────── BEGINNER ───────────
  {
    id: "fb-beginner",
    name: "Full Body Starter",
    level: "beginner",
    split: "full-body",
    daysPerWeek: 3,
    weeks: 8,
    description:
      "Train je hele lichaam 3× per week met de basisoefeningen. Perfect om techniek te leren en snel sterker te worden. Wissel dag A en B af.",
    days: [
      day("a", "Full Body A", "Squat, druk & roei", [
        ["goblet-squat", 3, "10-12"],
        ["machine-chest-press", 3, "10-12"],
        ["lat-pulldown", 3, "10-12"],
        ["seated-db-press", 2, "10-12"],
        ["leg-curl", 2, "12-15"],
        ["plank", 3, "30-45"],
      ]),
      day("b", "Full Body B", "Heup, druk & trek", [
        ["leg-press", 3, "10-12"],
        ["incline-db-press", 3, "10-12"],
        ["cable-row", 3, "10-12"],
        ["hip-thrust", 3, "10-12"],
        ["lateral-raise", 2, "12-15"],
        ["dead-bug", 3, "10"],
      ]),
    ],
  },
  {
    id: "ul-beginner",
    name: "Upper/Lower Basis",
    level: "beginner",
    split: "upper-lower",
    daysPerWeek: 4,
    weeks: 8,
    description:
      "4 dagen per week: bovenlichaam en onderlichaam apart. Meer volume per spiergroep dan full body, met voldoende herstel.",
    days: [
      day("upper", "Upper", "Borst, rug, schouders, armen", [
        ["bench-press", 3, "8-10"],
        ["lat-pulldown", 3, "10-12"],
        ["seated-db-press", 3, "10-12"],
        ["db-row", 3, "10-12"],
        ["barbell-curl", 2, "10-12"],
        ["triceps-pushdown", 2, "10-12"],
      ]),
      day("lower", "Lower", "Quads, hamstrings, billen, core", [
        ["back-squat", 3, "8-10"],
        ["romanian-deadlift", 3, "10-12"],
        ["leg-press", 3, "10-12"],
        ["leg-curl", 3, "12"],
        ["standing-calf-raise", 3, "12-15"],
        ["plank", 3, "45"],
      ]),
    ],
  },
  {
    id: "ppl-beginner",
    name: "Push/Pull/Legs Basis",
    level: "beginner",
    split: "ppl",
    daysPerWeek: 3,
    weeks: 8,
    description:
      "De klassieke PPL-split in 3 dagen. Elke spiergroep wordt één keer per week stevig getraind. Ideaal als je wilt wennen aan een split.",
    days: [
      day("push", "Push", "Borst, schouders, triceps", [
        ["machine-chest-press", 3, "10-12"],
        ["incline-db-press", 3, "10-12"],
        ["seated-db-press", 3, "10-12"],
        ["lateral-raise", 3, "12-15"],
        ["triceps-pushdown", 3, "12"],
      ]),
      day("pull", "Pull", "Rug, biceps", [
        ["lat-pulldown", 3, "10-12"],
        ["cable-row", 3, "10-12"],
        ["face-pull", 3, "15"],
        ["hammer-curl", 3, "12"],
        ["back-extension", 2, "12-15"],
      ]),
      day("legs", "Legs", "Benen, billen, core", [
        ["goblet-squat", 3, "10-12"],
        ["leg-press", 3, "12"],
        ["leg-curl", 3, "12"],
        ["glute-bridge", 3, "15"],
        ["standing-calf-raise", 3, "15"],
      ]),
    ],
  },

  // ─────────── GEMIDDELD ───────────
  {
    id: "fb-intermediate",
    name: "Full Body Kracht",
    level: "gemiddeld",
    split: "full-body",
    daysPerWeek: 3,
    weeks: 10,
    description:
      "Kracht-georiënteerd full body schema met zware compound lifts en lagere herhalingen. Drie verschillende dagen voor variatie.",
    days: [
      day("a", "Dag A – Squat", "Zware squat focus", [
        ["back-squat", 4, "5", 180],
        ["bench-press", 4, "6"],
        ["barbell-row", 3, "8"],
        ["walking-lunge", 2, "10"],
        ["hanging-leg-raise", 3, "10"],
      ]),
      day("b", "Dag B – Deadlift", "Zware hinge focus", [
        ["deadlift", 3, "5"],
        ["overhead-press", 4, "6"],
        ["pull-up", 3, "6-8"],
        ["bulgarian-split-squat", 3, "8"],
        ["face-pull", 3, "15"],
      ]),
      day("c", "Dag C – Volume", "Hypertrofie accent", [
        ["front-squat", 3, "8", 150],
        ["incline-db-press", 3, "10"],
        ["cable-row", 3, "10"],
        ["hip-thrust", 3, "10"],
        ["barbell-curl", 2, "12"],
        ["skull-crusher", 2, "12"],
      ]),
    ],
  },
  {
    id: "ul-intermediate",
    name: "Upper/Lower Hypertrofie",
    level: "gemiddeld",
    split: "upper-lower",
    daysPerWeek: 4,
    weeks: 10,
    description:
      "Twee upper- en twee lower-dagen met elk een andere focus (kracht en volume). Elke spiergroep 2× per week voor optimale spiergroei.",
    days: [
      day("upper-a", "Upper A – Kracht", "Zware drukken en roeien", [
        ["bench-press", 4, "6-8"],
        ["barbell-row", 4, "6-8"],
        ["overhead-press", 3, "8"],
        ["chin-up", 3, "8"],
        ["skull-crusher", 3, "10"],
        ["barbell-curl", 3, "10"],
      ]),
      day("lower-a", "Lower A – Kracht", "Squat focus", [
        ["back-squat", 4, "6-8"],
        ["romanian-deadlift", 3, "8"],
        ["leg-press", 3, "10"],
        ["leg-curl", 3, "10"],
        ["standing-calf-raise", 4, "10"],
        ["cable-crunch", 3, "12"],
      ]),
      day("upper-b", "Upper B – Volume", "Pump en detail", [
        ["incline-db-press", 4, "10-12"],
        ["lat-pulldown", 4, "10-12"],
        ["cable-crossover", 3, "12-15"],
        ["cable-row", 3, "12"],
        ["lateral-raise", 4, "15"],
        ["incline-db-curl", 3, "12"],
        ["overhead-triceps", 3, "12"],
      ]),
      day("lower-b", "Lower B – Volume", "Unilateraal en billen", [
        ["hack-squat", 4, "10-12"],
        ["hip-thrust", 4, "10"],
        ["bulgarian-split-squat", 3, "10"],
        ["leg-extension", 3, "15"],
        ["seated-calf-raise", 4, "15"],
        ["hanging-leg-raise", 3, "12"],
      ]),
    ],
  },
  {
    id: "ppl-intermediate",
    name: "PPL Hypertrofie",
    level: "gemiddeld",
    split: "ppl",
    daysPerWeek: 6,
    weeks: 10,
    description:
      "6 dagen per week Push/Pull/Legs (2× doorlopen). Veel volume voor maximale spiergroei. Vereist goed herstel en voeding.",
    days: [
      day("push", "Push", "Borst, schouders, triceps", [
        ["bench-press", 4, "6-8"],
        ["seated-db-press", 3, "8-10"],
        ["incline-db-press", 3, "10"],
        ["lateral-raise", 4, "12-15"],
        ["triceps-pushdown", 3, "12"],
        ["overhead-triceps", 3, "12"],
      ]),
      day("pull", "Pull", "Rug, achterste delts, biceps", [
        ["deadlift", 3, "5"],
        ["pull-up", 3, "8"],
        ["cable-row", 3, "10"],
        ["face-pull", 3, "15"],
        ["barbell-curl", 3, "10"],
        ["hammer-curl", 3, "12"],
      ]),
      day("legs", "Legs", "Quads, hamstrings, kuiten", [
        ["back-squat", 4, "6-8"],
        ["romanian-deadlift", 3, "8-10"],
        ["leg-press", 3, "12"],
        ["leg-curl", 3, "12"],
        ["standing-calf-raise", 4, "12"],
        ["cable-crunch", 3, "15"],
      ]),
    ],
  },

  // ─────────── GEVORDERD ───────────
  {
    id: "ppl-advanced",
    name: "PPL Gevorderd A/B",
    level: "gevorderd",
    split: "ppl",
    daysPerWeek: 6,
    weeks: 12,
    description:
      "Zes unieke dagen: een kracht-variant (A) en een hypertrofie-variant (B) van Push, Pull en Legs. Hoog volume en intensiteit voor ervaren lifters.",
    days: [
      day("push-a", "Push A – Kracht", "Zwaar bankdrukken", [
        ["bench-press", 5, "3-5", 180],
        ["overhead-press", 4, "5-6"],
        ["chest-dip", 3, "8-10"],
        ["lateral-raise", 4, "12"],
        ["close-grip-bench", 3, "8"],
      ]),
      day("pull-a", "Pull A – Kracht", "Zware deadlift", [
        ["deadlift", 5, "3", 210],
        ["pull-up", 4, "5-6"],
        ["barbell-row", 4, "6"],
        ["face-pull", 3, "15"],
        ["barbell-curl", 3, "8"],
      ]),
      day("legs-a", "Legs A – Kracht", "Zware squat", [
        ["back-squat", 5, "3-5", 210],
        ["romanian-deadlift", 4, "6"],
        ["bulgarian-split-squat", 3, "8"],
        ["nordic-curl", 3, "5"],
        ["standing-calf-raise", 4, "10"],
      ]),
      day("push-b", "Push B – Volume", "Hypertrofie", [
        ["incline-db-press", 4, "8-10"],
        ["arnold-press", 3, "10"],
        ["cable-crossover", 3, "12-15"],
        ["lateral-raise", 5, "15-20"],
        ["skull-crusher", 3, "10"],
        ["triceps-pushdown", 3, "15"],
      ]),
      day("pull-b", "Pull B – Volume", "Hypertrofie", [
        ["t-bar-row", 4, "8-10"],
        ["lat-pulldown", 4, "10-12"],
        ["db-row", 3, "12"],
        ["reverse-fly", 3, "15"],
        ["shrug", 3, "12"],
        ["incline-db-curl", 3, "12"],
        ["preacher-curl", 3, "12"],
      ]),
      day("legs-b", "Legs B – Volume", "Hypertrofie", [
        ["front-squat", 4, "8"],
        ["hip-thrust", 4, "10"],
        ["hack-squat", 3, "12"],
        ["leg-curl", 4, "12"],
        ["leg-extension", 3, "15"],
        ["seated-calf-raise", 4, "15"],
        ["ab-wheel", 3, "10"],
      ]),
    ],
  },
  {
    id: "ul-advanced",
    name: "Power Upper/Lower (PHUL)",
    level: "gevorderd",
    split: "upper-lower",
    daysPerWeek: 4,
    weeks: 12,
    description:
      "Power Hypertrophy Upper Lower: twee powerdagen voor maximale kracht en twee hypertrofiedagen voor massa. Bewezen gevorderd schema.",
    days: [
      day("upper-power", "Upper Power", "Kracht bovenlichaam", [
        ["bench-press", 4, "3-5", 180],
        ["barbell-row", 4, "3-5", 150],
        ["overhead-press", 3, "5-8"],
        ["pull-up", 3, "6-8"],
        ["barbell-curl", 3, "6-10"],
        ["skull-crusher", 3, "6-10"],
      ]),
      day("lower-power", "Lower Power", "Kracht onderlichaam", [
        ["back-squat", 4, "3-5", 210],
        ["deadlift", 3, "3-5", 210],
        ["leg-press", 4, "10-15"],
        ["leg-curl", 4, "6-10"],
        ["standing-calf-raise", 4, "6-10"],
      ]),
      day("upper-hyp", "Upper Hypertrofie", "Volume bovenlichaam", [
        ["incline-db-press", 4, "8-12"],
        ["db-fly", 3, "10-12"],
        ["cable-row", 4, "8-12"],
        ["db-row", 3, "10-12"],
        ["lateral-raise", 4, "10-15"],
        ["incline-db-curl", 4, "8-12"],
        ["overhead-triceps", 4, "8-12"],
      ]),
      day("lower-hyp", "Lower Hypertrofie", "Volume onderlichaam", [
        ["front-squat", 4, "8-12"],
        ["walking-lunge", 3, "10-12"],
        ["leg-extension", 4, "10-15"],
        ["leg-curl", 4, "10-15"],
        ["seated-calf-raise", 4, "8-12"],
        ["hanging-leg-raise", 3, "12"],
      ]),
    ],
  },
  {
    id: "fb-advanced",
    name: "Full Body DUP",
    level: "gevorderd",
    split: "full-body",
    daysPerWeek: 3,
    weeks: 12,
    description:
      "Daily Undulating Periodization: elke dag een andere intensiteit (zwaar, power, volume) voor dezelfde hoofdlifts. Efficiënt en zeer effectief.",
    days: [
      day("heavy", "Zware dag", "3–5 herhalingen", [
        ["back-squat", 5, "3", 210],
        ["bench-press", 5, "3", 180],
        ["barbell-row", 4, "5"],
        ["nordic-curl", 3, "5"],
        ["ab-wheel", 3, "8"],
      ]),
      day("power", "Power dag", "Snelheid en explosiviteit", [
        ["power-clean", 5, "3", 150],
        ["box-jump", 4, "4"],
        ["overhead-press", 4, "5"],
        ["pull-up", 4, "6"],
        ["deadlift", 3, "3", 180],
      ]),
      day("volume", "Volume dag", "8–12 herhalingen", [
        ["front-squat", 4, "8"],
        ["incline-db-press", 4, "10"],
        ["romanian-deadlift", 3, "10"],
        ["lat-pulldown", 4, "12"],
        ["lateral-raise", 3, "15"],
        ["hammer-curl", 3, "12"],
        ["overhead-triceps", 3, "12"],
      ]),
    ],
  },

  // ─────────── VOETBAL ───────────
  {
    id: "voetbal-explosief",
    name: "Voetbal: Explosiviteit",
    level: "gemiddeld",
    split: "voetbal",
    daysPerWeek: 2,
    weeks: 6,
    description:
      "Word sneller van je plek en win meer duels. Combinatie van plyometrie, power-lifts en unilaterale kracht. Plan minstens 48 uur voor een wedstrijd.",
    days: [
      day("power", "Power & Sprong", "Plyometrie + kracht", [
        ["box-jump", 4, "4"],
        ["broad-jump", 3, "4"],
        ["power-clean", 4, "3"],
        ["bulgarian-split-squat", 3, "6"],
        ["nordic-curl", 3, "5"],
        ["pallof-press", 3, "10"],
      ]),
      day("reactief", "Reactieve kracht", "Korte grondcontacten", [
        ["depth-jump", 4, "4"],
        ["split-squat-jump", 3, "6"],
        ["single-leg-hop", 3, "5"],
        ["kb-swing", 4, "10"],
        ["hip-thrust", 3, "8"],
        ["med-ball-slam", 3, "8"],
      ]),
    ],
  },
  {
    id: "voetbal-snelheid",
    name: "Voetbal: Snelheid & Agility",
    level: "beginner",
    split: "voetbal",
    daysPerWeek: 2,
    weeks: 6,
    description:
      "Verbeter je acceleratie, topsnelheid en wendbaarheid. Registreer je sprinttijden in seconden en zie je vooruitgang in de grafieken.",
    days: [
      day("acceleratie", "Acceleratie", "0–20 meter", [
        ["a-skip", 2, "20 m"],
        ["agility-ladder", 4, "20 s"],
        ["sprint-20m", 6, "1 sprint"],
        ["broad-jump", 3, "3"],
        ["shuttle-5-10-5", 4, "1"],
      ]),
      day("topsnelheid", "Topsnelheid & wendbaarheid", "Flying sprints + T-drill", [
        ["a-skip", 2, "20 m"],
        ["flying-sprint", 4, "1 sprint"],
        ["t-drill", 4, "1"],
        ["single-leg-hop", 3, "5"],
        ["nordic-curl", 2, "5"],
      ]),
    ],
  },
  {
    id: "voetbal-conditie",
    name: "Voetbal: Wedstrijdconditie",
    level: "gemiddeld",
    split: "voetbal",
    daysPerWeek: 2,
    weeks: 6,
    description:
      "Houd 90 minuten vol en blijf sprinten in de slotfase. Hoog-intensieve intervallen en herhaald sprintvermogen.",
    days: [
      day("aeroob", "Aerobe power", "4×4 intervallen", [
        ["interval-4x4", 4, "240 s", 180],
        ["jump-rope", 3, "60 s"],
        ["plank", 3, "45 s"],
      ]),
      day("rsa", "Herhaald sprinten", "Shuttles en circuits", [
        ["shuttle-run", 8, "30 s"],
        ["burpee", 3, "12"],
        ["sled-push", 4, "20 m"],
        ["rowing-intervals", 4, "60 s"],
        ["side-plank", 2, "30 s"],
      ]),
    ],
  },
  {
    id: "voetbal-inseason",
    name: "Voetbal: In-season Kracht",
    level: "gevorderd",
    split: "voetbal",
    daysPerWeek: 2,
    weeks: 16,
    description:
      "Onderhoud je kracht en power tijdens het seizoen zonder vermoeid aan de wedstrijd te beginnen. Laag volume, hoge kwaliteit.",
    days: [
      day("kracht", "Kracht (MD-4)", "Zwaar maar kort", [
        ["back-squat", 3, "4", 180],
        ["romanian-deadlift", 3, "6"],
        ["pull-up", 3, "6"],
        ["nordic-curl", 2, "5"],
        ["pallof-press", 2, "10"],
      ]),
      day("power", "Power (MD-2)", "Snel en fris", [
        ["box-jump", 3, "3"],
        ["kb-swing", 3, "8"],
        ["sprint-20m", 4, "1 sprint"],
        ["bench-press", 3, "5"],
        ["dead-bug", 2, "10"],
      ]),
    ],
  },
];

export const CATEGORY_LABEL: Record<ProgramCategory, string> = {
  fitness: "Fitness",
  thuis: "Thuis",
  sport: "Sportperformance",
};

export const PROGRAMS: Program[] = [
  ...BASE_PROGRAMS.map((p) => ({ ...p, kind: "program" as const, category: (p.split === "voetbal" ? "sport" : "fitness") as ProgramCategory })),
  ...EXTRA_PROGRAMS,
  ...WORKOUTS,
];

export function programCategory(p: Program): ProgramCategory {
  return p.category ?? (p.split === "voetbal" ? "sport" : "fitness");
}

export function isWorkout(p: Program): boolean {
  return p.kind === "workout";
}

export const LEVELS: Level[] = ["beginner", "gemiddeld", "gevorderd"];

export function getTemplate(id: string) {
  return PROGRAMS.find((p) => p.id === id);
}
