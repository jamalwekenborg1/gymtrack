import type { Exercise, Muscle } from "@/lib/types";

type Shape =
  | { t: "e"; cx: number; cy: number; rx: number; ry: number; rot?: number }
  | { t: "r"; x: number; y: number; w: number; h: number; r: number };

const FRONT: Partial<Record<Muscle, Shape[]>> = {
  shoulders: [
    { t: "e", cx: 30, cy: 46, rx: 8, ry: 7 },
    { t: "e", cx: 70, cy: 46, rx: 8, ry: 7 },
  ],
  chest: [
    { t: "e", cx: 41.5, cy: 54, rx: 9, ry: 7 },
    { t: "e", cx: 58.5, cy: 54, rx: 9, ry: 7 },
  ],
  biceps: [
    { t: "e", cx: 25, cy: 64, rx: 4.6, ry: 10, rot: 10 },
    { t: "e", cx: 75, cy: 64, rx: 4.6, ry: 10, rot: -10 },
  ],
  forearms: [
    { t: "e", cx: 20, cy: 87, rx: 4, ry: 11, rot: 12 },
    { t: "e", cx: 80, cy: 87, rx: 4, ry: 11, rot: -12 },
  ],
  abs: [{ t: "r", x: 43, y: 63, w: 14, h: 30, r: 5 }],
  obliques: [
    { t: "e", cx: 37.5, cy: 77, rx: 3.6, ry: 11 },
    { t: "e", cx: 62.5, cy: 77, rx: 3.6, ry: 11 },
  ],
  quads: [
    { t: "e", cx: 42, cy: 122, rx: 7.5, ry: 20 },
    { t: "e", cx: 58, cy: 122, rx: 7.5, ry: 20 },
  ],
  calves: [
    { t: "e", cx: 42, cy: 162, rx: 4.6, ry: 14 },
    { t: "e", cx: 58, cy: 162, rx: 4.6, ry: 14 },
  ],
  hipflexors: [
    { t: "e", cx: 43, cy: 99, rx: 4.5, ry: 4 },
    { t: "e", cx: 57, cy: 99, rx: 4.5, ry: 4 },
  ],
  adductors: [
    { t: "e", cx: 46.5, cy: 116, rx: 2.8, ry: 11 },
    { t: "e", cx: 53.5, cy: 116, rx: 2.8, ry: 11 },
  ],
};

const BACK: Partial<Record<Muscle, Shape[]>> = {
  traps: [{ t: "e", cx: 50, cy: 40, rx: 13, ry: 6 }],
  shoulders: [
    { t: "e", cx: 30, cy: 47, rx: 8, ry: 7 },
    { t: "e", cx: 70, cy: 47, rx: 8, ry: 7 },
  ],
  lats: [
    { t: "e", cx: 41, cy: 62, rx: 8.5, ry: 13, rot: 8 },
    { t: "e", cx: 59, cy: 62, rx: 8.5, ry: 13, rot: -8 },
  ],
  lowerback: [{ t: "r", x: 44, y: 75, w: 12, h: 18, r: 5 }],
  triceps: [
    { t: "e", cx: 25, cy: 64, rx: 4.6, ry: 10, rot: 10 },
    { t: "e", cx: 75, cy: 64, rx: 4.6, ry: 10, rot: -10 },
  ],
  forearms: [
    { t: "e", cx: 20, cy: 87, rx: 4, ry: 11, rot: 12 },
    { t: "e", cx: 80, cy: 87, rx: 4, ry: 11, rot: -12 },
  ],
  glutes: [
    { t: "e", cx: 43, cy: 103, rx: 8, ry: 8 },
    { t: "e", cx: 57, cy: 103, rx: 8, ry: 8 },
  ],
  hamstrings: [
    { t: "e", cx: 42, cy: 128, rx: 6.8, ry: 16 },
    { t: "e", cx: 58, cy: 128, rx: 6.8, ry: 16 },
  ],
  calves: [
    { t: "e", cx: 42, cy: 163, rx: 5, ry: 12 },
    { t: "e", cx: 58, cy: 163, rx: 5, ry: 12 },
  ],
};

const FRONT_SET = new Set(Object.keys(FRONT));
const BACK_SET = new Set(Object.keys(BACK));

function draw(s: Shape, fill: string, key: string, filter?: string) {
  if (s.t === "e")
    return (
      <ellipse
        key={key}
        cx={s.cx}
        cy={s.cy}
        rx={s.rx}
        ry={s.ry}
        fill={fill}
        filter={filter}
        transform={s.rot ? `rotate(${s.rot} ${s.cx} ${s.cy})` : undefined}
      />
    );
  return <rect key={key} x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r} fill={fill} filter={filter} />;
}

function Figure({
  map,
  primary,
  secondary,
  offsetX,
  id,
}: {
  map: Partial<Record<Muscle, Shape[]>>;
  primary: Muscle[];
  secondary: Muscle[];
  offsetX: number;
  id: string;
}) {
  const base = "#2a2a31";
  return (
    <g transform={`translate(${offsetX} 0)`}>
      {/* hoofd, nek, handen, voeten */}
      <circle cx={50} cy={20} r={10} fill={base} />
      <rect x={46} y={29} width={8} height={7} rx={2} fill={base} />
      <circle cx={17} cy={101} r={3.5} fill={base} />
      <circle cx={83} cy={101} r={3.5} fill={base} />
      <ellipse cx={42} cy={181} rx={5} ry={3} fill={base} />
      <ellipse cx={58} cy={181} rx={5} ry={3} fill={base} />
      {/* romp-basis */}
      <rect x={34} y={38} width={32} height={58} rx={12} fill="#1f1f25" />
      {(Object.keys(map) as Muscle[]).map((m) => {
        const isP = primary.includes(m);
        const isS = !isP && secondary.includes(m);
        const fill = isP ? "#c8ff2e" : isS ? "rgba(200,255,46,0.38)" : base;
        return map[m]!.map((s, i) => draw(s, fill, `${m}-${i}`, isP ? `url(#glow-${id})` : undefined));
      })}
    </g>
  );
}

export function MuscleMap({
  id,
  primary,
  secondary,
  variant = "thumb",
  className = "",
  label,
}: {
  id: string;
  primary: Muscle[];
  secondary: Muscle[];
  variant?: "thumb" | "hero";
  className?: string;
  label: string;
}) {
  const uid = `${id}-${variant}`.replace(/[^a-zA-Z0-9-]/g, "");
  const all = [...primary, ...secondary];
  const frontScore = primary.filter((m) => FRONT_SET.has(m) && !BACK_SET.has(m)).length;
  const backScore = primary.filter((m) => BACK_SET.has(m) && !FRONT_SET.has(m)).length;
  const showFront = variant === "hero" || frontScore >= backScore;
  const showBack = variant === "hero" || backScore > frontScore;
  const both = showFront && showBack;
  const width = both ? 220 : 100;
  return (
    <div
      className={`relative overflow-hidden bg-[radial-gradient(120%_90%_at_50%_0%,#1c240c_0%,#131316_55%,#0e0e11_100%)] ${className}`}
      aria-label={label}
      role="img"
    >
      <svg viewBox={`0 0 ${width} 190`} className="h-full w-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          <filter id={`glow-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {showFront && <Figure map={FRONT} primary={primary} secondary={all} offsetX={0} id={uid} />}
        {showBack && <Figure map={BACK} primary={primary} secondary={all} offsetX={both ? 120 : 0} id={uid} />}
      </svg>
    </div>
  );
}

export default function ExerciseImage({
  exercise,
  variant = "thumb",
  className = "",
}: {
  exercise: Exercise;
  variant?: "thumb" | "hero";
  className?: string;
}) {
  return (
    <MuscleMap
      id={exercise.id}
      primary={exercise.primary}
      secondary={exercise.secondary}
      variant={variant}
      className={className}
      label={`Afbeelding: spiergroepen voor ${exercise.name}`}
    />
  );
}
