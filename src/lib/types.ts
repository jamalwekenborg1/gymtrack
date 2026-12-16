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
  | "calves";

export type Category = "kracht" | "voetbal";

export type GroupId =
  | "borst"
  | "rug"
  | "schouders"
  | "armen"
  | "benen"
  | "billen"
  | "core"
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
}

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

export interface Program {
  id: string;
  name: string;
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
}

export interface LoggedSet {
  weight: number;
  reps: number;
}

export interface WorkoutLog {
  id: string;
  name: string;
  programId?: string;
  dayId?: string;
  startedAt: number;
  finishedAt: number;
  note?: string;
  exercises: { exerciseId: string; sets: LoggedSet[] }[];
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
}
