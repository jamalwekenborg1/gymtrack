export type Muscle =
  | "chest"
  | "shoulders"
  | "biceps"
  | "triceps"
  | "forearms"
  | "abs"
  | "obliques"
  | "quads"
  | "traps"
  | "lats"
  | "lowerback"
  | "glutes"
  | "hamstrings"
  | "calves"
  | "adductors"
  | "hipflexors";

/** "voetbal" = sportperformance (snelheid, explosiviteit, conditie) */
export type Category = "kracht" | "mobiliteit" | "voetbal";

export type GroupId =
  | "borst"
  | "rug"
  | "schouders"
  | "armen"
  | "benen"
  | "billen"
  | "core"
  | "mobiliteit"
  | "explosiviteit"
  | "snelheid"
  | "conditie";

export type Level = "beginner" | "gemiddeld" | "gevorderd";

/** weight = kg × reps, reps = herhalingen (+ optioneel extra kg), time = seconden */
export type Tracking = "weight" | "reps" | "time";

export interface Exercise {
  id: string;
  name: string;
  group: GroupId;
  category: Category;
  primary: Muscle[];
  secondary: Muscle[];
  equipment: string[];
  level: Level;
  tracking: Tracking;
  rest: number;
  description: string;
  technique: string[];
  tips: string[];
  /** Afgeleide materiaalcategorieën voor filters */
  gear: Gear[];
  /** Ids van vergelijkbare oefeningen (zelfde spieren/patroon) */
  alternatives: string[];
}

export type Gear =
  | "lichaamsgewicht"
  | "dumbbells"
  | "barbell"
  | "kettlebell"
  | "kabel"
  | "machine"
  | "bank"
  | "elastiek"
  | "stang"
  | "bal"
  | "veld"
  | "overig";

export interface ProgramExercise {
  exerciseId: string;
  sets: number;
  reps: string;
  rest: number;
}

export interface ProgramDay {
  id: string;
  name: string;
  focus?: string;
  exercises: ProgramExercise[];
}

export type Split = "ppl" | "upper-lower" | "full-body" | "voetbal" | "custom";

export type ProgramCategory = "fitness" | "thuis" | "sport";

export interface Program {
  id: string;
  name: string;
  /** "workout" = losse kant-en-klare training (1 dag), anders meerdaags programma */
  kind?: "program" | "workout";
  category?: ProgramCategory;
  /** Geschatte duur in minuten (workouts) */
  duration?: number;
  level: Level;
  split: Split;
  daysPerWeek: number;
  weeks?: number;
  description: string;
  days: ProgramDay[];
  custom?: boolean;
  basedOn?: string;
  updatedAt?: number;
}

export interface SetEntry {
  id: string;
  weight: number | null;
  reps: number | null;
  done: boolean;
  /** Reps in reserve (0 = tot falen), optioneel */
  rir?: number | null;
}

export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  targetReps?: string;
  rest: number;
  sets: SetEntry[];
}

export interface ActiveWorkout {
  id: string;
  name: string;
  startedAt: number;
  programId?: string;
  dayId?: string;
  exercises: WorkoutExercise[];
  note?: string;
  /** Index van de oefening die in de workoutmodus open staat */
  current?: number;
}

export interface LoggedSet {
  weight: number;
  reps: number;
  rir?: number;
}

export interface WorkoutLog {
  id: string;
  name: string;
  programId?: string;
  dayId?: string;
  startedAt: number;
  finishedAt: number;
  note?: string;
  exercises: { exerciseId: string; sets: LoggedSet[]; targetReps?: string }[];
}

export type Goal =
  | "spiermassa"
  | "kracht"
  | "vetverlies"
  | "voetbal"
  | "conditie"
  | "algemeen";

export interface StrengthGoal {
  id: string;
  exerciseId: string;
  targetKg: number;
}

export interface Profile {
  name: string;
  age: number | null;
  bodyweight: number | null;
  height: number | null;
  goal: Goal;
  level: Level;
  weeklyTarget: number;
  trainingDays: number[]; // 0 = maandag ... 6 = zondag
  defaultRest: number;
  sound: boolean;
  vibration: boolean;
  strengthGoals: StrengthGoal[];
  bodyweightTarget: number | null;
  reminders: ReminderSettings;
}

export interface ReminderSettings {
  training: boolean;
  /** HH:MM */
  trainingTime: string;
  sleep: boolean;
  sleepTime: string;
  /** Herinnering 's ochtends als de slaaptimer nog loopt */
  wake: boolean;
  wakeTime: string;
}

export interface PlanSlot {
  programId: string;
  dayId: string;
}

export interface RestTimer {
  endsAt: number;
  duration: number;
  label?: string;
}

export interface AppState {
  version: 1;
  profile: Profile;
  customPrograms: Program[];
  activeProgramId: string | null;
  plan: (PlanSlot | null)[]; // index 0 = maandag
  activeWorkout: ActiveWorkout | null;
  history: WorkoutLog[];
  rest: RestTimer | null;
  favorites: string[];
  /** Beslissingen over progressive-overloadvoorstellen, per oefening */
  overload: Record<string, OverloadDecision>;
  /** Geregistreerde slaapperiodes */
  sleep: SleepEntry[];
  /** Starttijd van een lopende slaaptimer (timestamp) */
  sleepStart: number | null;
  /** Dagelijkse herstel-check-ins */
  checkins: Checkin[];
}

export interface OverloadDecision {
  exerciseId: string;
  /** startedAt van de training waarop het voorstel gebaseerd is */
  basedOn: number;
  status: "accepted" | "rejected";
  weight: number;
  reps: number;
  decidedAt: number;
}

export interface SleepEntry {
  id: string;
  start: number;
  end: number;
}

/** Scores 1–5; null = niet ingevuld */
export interface Checkin {
  /** Lokale datum YYYY-MM-DD */
  date: string;
  sleepQuality: number | null;
  soreness: number | null;
  stress: number | null;
  energy: number | null;
  fatigue: number | null;
  updatedAt: number;
}
