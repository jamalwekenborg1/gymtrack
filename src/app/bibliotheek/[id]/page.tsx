import { EXERCISES } from "@/lib/exercises";
import ExerciseDetail from "./ExerciseDetail";

export function generateStaticParams() {
  return EXERCISES.map((e) => ({ id: e.id }));
}

export const dynamicParams = false;

export default function Page() {
  return <ExerciseDetail />;
}
