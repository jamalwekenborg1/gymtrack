import type { Program, ProgramCategory, Level, Split } from "./types";
import { day, type Row } from "./programHelpers";

function workout(
  id: string,
  name: string,
  category: ProgramCategory,
  level: Level,
  duration: number,
  description: string,
  rows: Row[]
): Program {
  return {
    id,
    name,
    kind: "workout",
    category,
    level,
    duration,
    split: category === "sport" ? "voetbal" : "full-body",
    daysPerWeek: 1,
    description,
    days: [day("sessie", name, description, rows)],
  };
}

/** Losse, kant-en-klare trainingen. */
export const WORKOUTS: Program[] = [
  // ───────── FITNESS ─────────
  workout("w-borst-triceps", "Borst & triceps", "fitness", "gemiddeld", 55, "Zware drukoefeningen en isolatie voor borst en triceps.", [
    ["bench-press", 4, "6-8"], ["incline-db-press", 3, "8-10"], ["cable-crossover", 3, "12"], ["chest-dip", 3, "8-10"], ["triceps-pushdown", 3, "12"], ["overhead-triceps", 3, "12"],
  ]),
  workout("w-rug-biceps", "Rug & biceps", "fitness", "gemiddeld", 55, "Verticaal en horizontaal trekken voor een brede, dikke rug.", [
    ["pull-up", 4, "6-8"], ["barbell-row", 4, "8"], ["lat-pulldown", 3, "10-12"], ["face-pull", 3, "15"], ["barbell-curl", 3, "10"], ["hammer-curl", 3, "12"],
  ]),
  workout("w-benen-kracht", "Benen: kracht", "fitness", "gevorderd", 60, "Zware squats en hinges met lage herhalingen.", [
    ["back-squat", 5, "5", 180], ["romanian-deadlift", 4, "6"], ["bulgarian-split-squat", 3, "8"], ["leg-curl", 3, "10"], ["standing-calf-raise", 4, "10"],
  ]),
  workout("w-benen-volume", "Benen: spieropbouw", "fitness", "gemiddeld", 55, "Veel volume voor quads, hamstrings, billen en kuiten.", [
    ["hack-squat", 4, "10"], ["leg-press", 3, "12"], ["leg-extension", 3, "15"], ["leg-curl", 3, "12"], ["hip-thrust", 3, "10"], ["seated-calf-raise", 4, "15"],
  ]),
  workout("w-benen-sprong", "Benen & sprongkracht", "fitness", "gemiddeld", 50, "Eerst explosieve sprongen, daarna kracht en volume op de machines.", [
    ["vertical-jump", 4, "5", 90], ["leg-press", 4, "8-12"], ["leg-extension", 3, "10-15"], ["seated-leg-curl", 3, "10-12"], ["standing-calf-raise", 4, "12-15"],
  ]),
  workout("w-schouders-armen", "Schouders & armen", "fitness", "gemiddeld", 50, "Overhead press, delts en een armen-finisher.", [
    ["overhead-press", 4, "6-8"], ["lateral-raise", 4, "12-15"], ["reverse-pec-deck", 3, "15"], ["incline-db-curl", 3, "12"], ["skull-crusher", 3, "10"], ["cable-curl", 2, "15"],
  ]),
  workout("w-fullbody-basis", "Full body basis", "fitness", "beginner", 45, "Alle grote spiergroepen met oefeningen die makkelijk te leren zijn.", [
    ["goblet-squat", 3, "10"], ["db-bench-press", 3, "10"], ["lat-pulldown", 3, "10"], ["kb-deadlift", 3, "10"], ["seated-db-press", 2, "12"], ["plank", 3, "30 s"],
  ]),
  workout("w-fullbody-machines", "Full body machines", "fitness", "beginner", 45, "Veilig en efficiënt trainen met machines.", [
    ["leg-press", 3, "12"], ["machine-chest-press", 3, "12"], ["machine-row", 3, "12"], ["machine-shoulder-press", 2, "12"], ["leg-curl", 2, "12"], ["machine-crunch", 2, "15"],
  ]),
  workout("w-billen-hamstrings", "Billen & hamstrings", "fitness", "gemiddeld", 50, "Hip thrusts, hinges en isolatie voor de achterkant.", [
    ["hip-thrust", 4, "8-10"], ["romanian-deadlift", 3, "10"], ["bulgarian-split-squat", 3, "10"], ["hip-abduction", 3, "15"], ["cable-pull-through", 3, "12"], ["single-leg-glute-bridge", 2, "12"],
  ]),
  workout("w-upper-pump", "Bovenlichaam pump", "fitness", "gemiddeld", 50, "Hoge herhalingen en constante spanning voor het bovenlichaam.", [
    ["incline-db-press", 3, "10"], ["chest-supported-row", 3, "10"], ["pec-deck", 3, "12"], ["close-grip-pulldown", 3, "12"], ["cable-lateral-raise", 3, "15"], ["bayesian-curl", 2, "12"], ["overhead-cable-extension", 2, "12"],
  ]),
  workout("w-deadlift", "Deadlift-dag", "fitness", "gevorderd", 60, "Zware deadlifts met ondersteunend rugwerk en grip.", [
    ["deadlift", 5, "3", 210], ["pendlay-row", 4, "5"], ["pull-up", 3, "8"], ["good-morning", 3, "8"], ["farmers-walk", 3, "30 m"], ["hanging-leg-raise", 3, "10"],
  ]),
  workout("w-core", "Core & stabiliteit", "fitness", "beginner", 30, "Anti-rotatie, anti-extensie en buikspierkracht.", [
    ["dead-bug", 3, "10"], ["pallof-press", 3, "10"], ["side-plank", 3, "30 s"], ["cable-woodchopper", 3, "12"], ["hanging-leg-raise", 3, "10"], ["ab-wheel", 3, "8"],
  ]),
  workout("w-kracht-express", "Kracht express", "fitness", "gemiddeld", 30, "Vier hoofdoefeningen in een half uur voor drukke dagen.", [
    ["trap-bar-deadlift", 3, "5"], ["db-bench-press", 3, "8"], ["chin-up", 3, "6-8"], ["kb-swing", 3, "15"],
  ]),
  workout("w-armen", "Armen", "fitness", "beginner", 40, "Biceps, triceps en onderarmen.", [
    ["barbell-curl", 3, "10"], ["close-grip-bench", 3, "8"], ["hammer-curl", 3, "12"], ["triceps-pushdown", 3, "12"], ["preacher-curl", 2, "12"], ["db-kickback", 2, "15"], ["wrist-curl", 2, "15"],
  ]),

  // ───────── THUIS ─────────
  workout("w-thuis-basis", "Lichaamsgewicht basis", "thuis", "beginner", 30, "Full body zonder materiaal.", [
    ["air-squat", 3, "15"], ["push-up", 3, "8-12"], ["superman", 3, "12"], ["glute-bridge", 3, "15"], ["split-squat", 3, "10"], ["plank", 3, "30 s"], ["dead-bug", 2, "10"],
  ]),
  workout("w-thuis-hiit", "HIIT zonder materiaal", "thuis", "gemiddeld", 25, "Korte, intensieve intervallen voor conditie en vetverbranding.", [
    ["burpee", 4, "10", 30], ["mountain-climber", 4, "30 s", 30], ["squat-jump", 4, "10", 30], ["jumping-jacks", 4, "30 s", 30], ["plank-shoulder-tap", 4, "16", 30], ["high-knees", 4, "30 s", 30],
  ]),
  workout("w-thuis-dumbbells", "Full body met dumbbells", "thuis", "gemiddeld", 45, "Complete training met alleen een paar dumbbells.", [
    ["goblet-squat", 4, "10"], ["db-floor-press", 4, "10"], ["db-row", 4, "10"], ["single-leg-rdl", 3, "10"], ["seated-db-press", 3, "10"], ["russian-twist", 3, "20"],
  ]),
  workout("w-thuis-elastiek", "Bovenlichaam met elastiek", "thuis", "beginner", 30, "Borst, rug, schouders en armen met weerstandsbanden.", [
    ["band-chest-press", 3, "15"], ["band-row", 3, "15"], ["band-overhead-press", 3, "12"], ["band-pull-apart", 3, "20"], ["band-curl", 3, "15"], ["band-pushdown", 3, "15"],
  ]),
  workout("w-thuis-benen", "Benen & billen thuis", "thuis", "beginner", 35, "Unilaterale oefeningen en isometrie voor sterke benen.", [
    ["split-squat", 3, "10"], ["single-leg-glute-bridge", 3, "12"], ["curtsy-lunge", 3, "10"], ["wall-sit", 3, "45 s"], ["monster-walk", 3, "20"], ["single-leg-calf-raise", 3, "15"],
  ]),
  workout("w-thuis-core", "Core in 15 minuten", "thuis", "beginner", 15, "Korte buikspier- en rompstabiliteitsroutine.", [
    ["hollow-hold", 3, "30 s", 30], ["bicycle-crunch", 3, "20", 30], ["side-plank", 2, "30 s", 30], ["reverse-crunch", 3, "12", 30], ["bird-dog", 2, "10", 30],
  ]),
  workout("w-thuis-calisthenics", "Calisthenics push", "thuis", "gevorderd", 40, "Gevorderde push-up-varianten voor borst, schouders en triceps.", [
    ["archer-push-up", 4, "6"], ["pike-push-up", 4, "8"], ["decline-push-up", 3, "12"], ["bench-dip", 3, "15"], ["diamond-push-up", 3, "10"], ["plyo-push-up", 3, "6"],
  ]),
  workout("w-thuis-kettlebell", "Kettlebell full body", "thuis", "gemiddeld", 35, "Swings, squats en presses met één of twee kettlebells.", [
    ["kb-swing", 5, "15"], ["goblet-squat", 4, "10"], ["kb-press", 3, "8"], ["kb-gorilla-row", 3, "10"], ["kb-deadlift", 3, "12"], ["suitcase-carry", 3, "30 m"],
  ]),
  workout("w-thuis-optrekstang", "Pull met optrekstang", "thuis", "gemiddeld", 35, "Rug en biceps met een deurstang.", [
    ["pull-up", 4, "5-8"], ["negative-pull-up", 3, "5"], ["chin-up", 3, "6"], ["dead-hang", 3, "30 s"], ["hanging-leg-raise", 3, "10"], ["superman", 3, "12"],
  ]),
  workout("w-thuis-mobiliteit", "Mobiliteit & herstel", "thuis", "beginner", 20, "Rustige routine voor soepele heupen, rug en schouders.", [
    ["cat-cow", 2, "10"], ["worlds-greatest-stretch", 2, "5"], ["hip-90-90", 2, "10"], ["hip-flexor-stretch", 2, "40 s"], ["pigeon-stretch", 2, "45 s"], ["childs-pose", 2, "45 s"], ["open-book", 2, "8"],
  ]),
  workout("w-thuis-ochtend", "Ochtendroutine", "thuis", "beginner", 10, "Tien minuten om wakker en soepel te worden.", [
    ["arm-circles", 1, "10", 15], ["inchworm", 2, "5", 15], ["air-squat", 2, "15", 15], ["spiderman-lunge", 2, "6", 15], ["push-up", 2, "10", 15], ["plank", 1, "45 s", 15],
  ]),

  // ───────── SPORTPERFORMANCE ─────────
  workout("w-sport-warmup", "Blessurepreventie warming-up", "sport", "beginner", 20, "Activatie, hamstrings, liezen en sprints voor training of wedstrijd.", [
    ["a-skip", 2, "20 s", 20], ["high-knees", 2, "20 s", 20], ["leg-swing-front", 1, "10", 15], ["leg-swing-side", 1, "10", 15], ["nordic-curl", 2, "5"], ["copenhagen-plank", 2, "20 s"], ["single-leg-hop", 2, "5"], ["sprint-20m", 3, "1 sprint"],
  ]),
  workout("w-sport-acceleratie", "Acceleratie", "sport", "gemiddeld", 40, "Sneller van je plek: korte sprints met en zonder weerstand.", [
    ["a-skip", 2, "20 s"], ["sprint-10m", 6, "1 sprint"], ["resisted-sprint", 4, "1 sprint"], ["broad-jump", 4, "3"], ["reaction-sprint", 5, "1 sprint"],
  ]),
  workout("w-sport-topsnelheid", "Topsnelheid", "sport", "gevorderd", 45, "Langere sprints en bounding voor maximale snelheid.", [
    ["b-skip", 2, "20 s"], ["sprint-40m", 3, "1 sprint"], ["flying-sprint", 4, "1 sprint"], ["bounding", 3, "30 m"], ["nordic-curl", 3, "5"],
  ]),
  workout("w-sport-wendbaarheid", "Wendbaarheid", "sport", "gemiddeld", 35, "Voetenwerk en richtingsveranderingen.", [
    ["agility-ladder", 4, "20 s"], ["lateral-shuffle", 4, "20 s"], ["shuttle-5-10-5", 4, "1"], ["zigzag-cones", 4, "1"], ["t-drill", 3, "1"], ["carioca", 2, "20 s"],
  ]),
  workout("w-sport-sprongkracht", "Sprongkracht", "sport", "gemiddeld", 40, "Plyometrie voor kopduels en explosieve afzet.", [
    ["pogo-jumps", 3, "15"], ["box-jump", 4, "4"], ["squat-jump", 3, "6"], ["hurdle-hop", 4, "5"], ["skater-jump", 3, "8"], ["single-leg-box-jump", 3, "3"],
  ]),
  workout("w-sport-power", "Power in de gym", "sport", "gevorderd", 55, "Olympische lifts, sprongen en worpen voor maximale power.", [
    ["hang-power-clean", 5, "3"], ["trap-bar-jump", 4, "4"], ["push-press", 4, "4"], ["med-ball-rotational-throw", 3, "6"], ["med-ball-scoop-toss", 3, "5"], ["nordic-curl", 3, "5"],
  ]),
  workout("w-sport-rsa", "Herhaald sprintvermogen", "sport", "gemiddeld", 35, "Blijf sprinten tot in de laatste minuut.", [
    ["sprint-intervals", 2, "300 s"], ["shuttle-run", 6, "30 s"], ["sprint-20m", 6, "1 sprint"], ["burpee", 3, "10"],
  ]),
  workout("w-sport-aeroob", "Aerobe basis", "sport", "beginner", 45, "Rustige duur en lichte intervallen voor je uithoudingsvermogen.", [
    ["fartlek", 1, "1500 s"], ["stair-climb", 4, "60 s"], ["jump-rope", 3, "60 s"],
  ]),
  workout("w-sport-preventie", "Blessurepreventie kracht", "sport", "beginner", 35, "Hamstrings, liezen, enkels en romp sterker maken.", [
    ["nordic-curl", 3, "5"], ["copenhagen-plank", 3, "20 s"], ["single-leg-rdl", 3, "8"], ["tibialis-raise", 3, "20"], ["single-leg-calf-raise", 3, "15"], ["pallof-press", 2, "10"],
  ]),
  workout("w-sport-herstel", "Herstel na de wedstrijd", "sport", "beginner", 25, "Rustig fietsen, foam rollen en stretchen.", [
    ["bike-intervals", 1, "600 s"], ["foam-roll-quads", 1, "60 s"], ["foam-roll-calves", 1, "60 s"], ["hip-flexor-stretch", 2, "40 s"], ["pigeon-stretch", 2, "45 s"], ["standing-hamstring-stretch", 2, "40 s"], ["childs-pose", 1, "60 s"],
  ]),
  workout("w-sport-circuit", "Conditiecircuit", "sport", "gevorderd", 40, "Zwaar circuit met ropes, slee en full-body oefeningen.", [
    ["battle-ropes", 4, "30 s"], ["db-thruster", 4, "10"], ["sled-push", 4, "20 m"], ["bear-crawl", 4, "30 s"], ["rowing-intervals", 4, "60 s"], ["man-maker", 3, "6"],
  ]),
];

function program(
  id: string,
  name: string,
  category: ProgramCategory,
  level: Level,
  split: Split,
  daysPerWeek: number,
  weeks: number,
  description: string,
  days: Program["days"]
): Program {
  return { id, name, kind: "program", category, level, split, daysPerWeek, weeks, description, days };
}

/** Extra meerdaagse programma's (2 t/m 5 dagen, fitness/thuis/sport). */
export const EXTRA_PROGRAMS: Program[] = [
  program("fb-2-minimal", "Full Body 2× Minimaal", "fitness", "beginner", "full-body", 2, 8,
    "Weinig tijd? Twee volledige trainingen per week met de belangrijkste basisoefeningen.", [
      day("a", "Full Body A", "Squat & bankdrukken", [["back-squat", 3, "6-8"], ["bench-press", 3, "6-8"], ["lat-pulldown", 3, "10"], ["romanian-deadlift", 2, "10"], ["plank", 3, "40 s"]]),
      day("b", "Full Body B", "Deadlift & overhead press", [["deadlift", 3, "5"], ["overhead-press", 3, "8"], ["cable-row", 3, "10"], ["bulgarian-split-squat", 2, "10"], ["hanging-leg-raise", 3, "10"]]),
    ]),
  program("split-5", "5-daagse split", "fitness", "gemiddeld", "custom", 5, 10,
    "Upper, Lower, Push, Pull en Legs: elke spiergroep twee keer per week met veel volume.", [
      day("upper", "Upper", "Kracht bovenlichaam", [["bench-press", 4, "6"], ["barbell-row", 4, "6"], ["overhead-press", 3, "8"], ["lat-pulldown", 3, "10"], ["barbell-curl", 2, "10"], ["triceps-pushdown", 2, "12"]]),
      day("lower", "Lower", "Kracht onderlichaam", [["back-squat", 4, "6"], ["romanian-deadlift", 3, "8"], ["leg-press", 3, "10"], ["leg-curl", 3, "10"], ["standing-calf-raise", 4, "10"]]),
      day("push", "Push", "Borst, schouders, triceps", [["incline-db-press", 4, "10"], ["seated-db-press", 3, "10"], ["cable-crossover", 3, "12"], ["lateral-raise", 4, "15"], ["overhead-triceps", 3, "12"]]),
      day("pull", "Pull", "Rug en biceps", [["pull-up", 4, "8"], ["chest-supported-row", 3, "10"], ["face-pull", 3, "15"], ["reverse-pec-deck", 3, "15"], ["hammer-curl", 3, "12"]]),
      day("legs", "Legs", "Benen en billen", [["front-squat", 3, "8"], ["hip-thrust", 4, "10"], ["bulgarian-split-squat", 3, "10"], ["leg-extension", 3, "15"], ["seated-calf-raise", 4, "15"]]),
    ]),
  program("thuis-2", "Thuis Full Body 2×", "thuis", "beginner", "full-body", 2, 6,
    "Twee keer per week thuis trainen zonder materiaal. Ideaal om te beginnen.", [
      day("a", "Thuis A", "Squat, push, rug", [["air-squat", 3, "15"], ["push-up", 3, "8-12"], ["superman", 3, "12"], ["glute-bridge", 3, "15"], ["plank", 3, "30 s"]]),
      day("b", "Thuis B", "Lunge, push, core", [["split-squat", 3, "10"], ["incline-push-up", 3, "12"], ["single-leg-glute-bridge", 3, "10"], ["bird-dog", 3, "10"], ["side-plank", 2, "30 s"]]),
    ]),
  program("thuis-3", "Thuis Dumbbell 3×", "thuis", "gemiddeld", "full-body", 3, 8,
    "Drie full body-trainingen per week met alleen dumbbells.", [
      day("a", "Dag A", "Squat & druk", [["goblet-squat", 4, "10"], ["db-floor-press", 4, "10"], ["db-row", 3, "10"], ["seated-db-press", 3, "10"], ["russian-twist", 3, "20"]]),
      day("b", "Dag B", "Hinge & trek", [["single-leg-rdl", 3, "10"], ["reverse-lunge", 3, "10"], ["db-row", 4, "12"], ["arnold-press", 3, "10"], ["hammer-curl", 3, "12"], ["hollow-hold", 3, "30 s"]]),
      day("c", "Dag C", "Volume", [["heel-elevated-goblet", 3, "12"], ["db-floor-press", 3, "12"], ["db-pullover", 3, "12"], ["lateral-raise", 3, "15"], ["db-skull-crusher", 3, "12"], ["dead-bug", 3, "10"]]),
    ]),
  program("thuis-4", "Thuis Upper/Lower 4×", "thuis", "gemiddeld", "upper-lower", 4, 8,
    "Vier keer per week thuis met dumbbells, elastiek en lichaamsgewicht.", [
      day("upper-a", "Upper A", "Duwen en trekken", [["db-floor-press", 4, "8-10"], ["db-row", 4, "10"], ["pike-push-up", 3, "8"], ["band-pull-apart", 3, "20"], ["band-curl", 3, "15"]]),
      day("lower-a", "Lower A", "Squat focus", [["goblet-squat", 4, "10"], ["single-leg-rdl", 3, "10"], ["split-squat", 3, "10"], ["single-leg-calf-raise", 3, "15"], ["plank", 3, "45 s"]]),
      day("upper-b", "Upper B", "Volume", [["decline-push-up", 3, "12"], ["band-row", 3, "15"], ["arnold-press", 3, "10"], ["lateral-raise", 3, "15"], ["diamond-push-up", 3, "10"]]),
      day("lower-b", "Lower B", "Billen & hamstrings", [["db-sumo-squat", 4, "12"], ["sliding-leg-curl", 3, "10"], ["curtsy-lunge", 3, "10"], ["frog-pump", 3, "20"], ["side-plank", 3, "30 s"]]),
    ]),
  program("voetbal-preseason", "Voetbal: Voorbereiding 3×", "sport", "gemiddeld", "voetbal", 3, 6,
    "Drie trainingen per week in de voorbereiding: kracht, snelheid en wedstrijdconditie.", [
      day("kracht", "Kracht & preventie", "Basis kracht", [["trap-bar-deadlift", 4, "5"], ["bulgarian-split-squat", 3, "8"], ["nordic-curl", 3, "5"], ["copenhagen-plank", 3, "20 s"], ["pallof-press", 3, "10"]]),
      day("snelheid", "Snelheid & sprong", "Acceleratie en plyo", [["a-skip", 2, "20 s"], ["sprint-10m", 5, "1 sprint"], ["box-jump", 4, "4"], ["skater-jump", 3, "8"], ["shuttle-5-10-5", 4, "1"]]),
      day("conditie", "Wedstrijdconditie", "Intervallen", [["interval-4x4", 4, "240 s", 180], ["sprint-intervals", 1, "300 s"], ["mountain-climber", 3, "30 s"]]),
    ]),
];
