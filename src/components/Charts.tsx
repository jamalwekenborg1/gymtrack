"use client";

import { useState } from "react";
import { formatDate, formatNumber } from "@/lib/utils";

export function LineChart({
  points,
  unit = "",
  height = 200,
  invert = false,
}: {
  points: { x: number; y: number }[];
  unit?: string;
  height?: number;
  invert?: boolean;
}) {
  const [sel, setSel] = useState<number | null>(null);
  if (points.length === 0) return null;
  const W = 340;
  const H = height;
  const P = { l: 36, r: 12, t: 16, b: 26 };
  const ys = points.map((p) => p.y);
  let min = Math.min(...ys);
  let max = Math.max(...ys);
  if (min === max) {
    min = min - Math.max(1, Math.abs(min) * 0.1);
    max = max + Math.max(1, Math.abs(max) * 0.1);
  }
  const pad = (max - min) * 0.12;
  min = Math.max(0, min - pad);
  max = max + pad;
  const sx = (i: number) => (points.length === 1 ? (P.l + W - P.r) / 2 : P.l + (i / (points.length - 1)) * (W - P.l - P.r));
  const sy = (v: number) => {
    const n = (v - min) / (max - min);
    return P.t + (invert ? n : 1 - n) * (H - P.t - P.b);
  };
  const line = points.map((p, i) => `${i ? "L" : "M"}${sx(i).toFixed(1)},${sy(p.y).toFixed(1)}`).join(" ");
  const area = `${line} L${sx(points.length - 1)},${H - P.b} L${sx(0)},${H - P.b} Z`;
  const ticks = [0, 0.5, 1].map((t) => min + t * (max - min));
  const active = sel ?? points.length - 1;
  const ap = points[active];
  const labelIdx = points.length <= 5 ? points.map((_, i) => i) : [0, Math.floor((points.length - 1) / 2), points.length - 1];

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between px-1">
        <div>
          <span className="font-display text-3xl font-bold">{formatNumber(ap.y)}</span>
          <span className="ml-1 text-sm text-muted">{unit}</span>
        </div>
        <span className="text-xs text-muted">{formatDate(ap.x, { day: "numeric", month: "short", year: "numeric" })}</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full touch-none select-none" role="img" aria-label="Progressiegrafiek">
        <defs>
          <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#c8ff2e" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#c8ff2e" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={P.l} x2={W - P.r} y1={sy(t)} y2={sy(t)} stroke="#2a2a30" strokeDasharray="3 4" />
            <text x={P.l - 6} y={sy(t) + 3} textAnchor="end" fontSize="10" fill="#8b8b94">
              {formatNumber(t, 0)}
            </text>
          </g>
        ))}
        {labelIdx.map((i) => (
          <text key={i} x={sx(i)} y={H - 8} textAnchor={points.length > 1 && i === 0 ? "start" : points.length > 1 && i === points.length - 1 ? "end" : "middle"} fontSize="10" fill="#8b8b94">
            {formatDate(points[i].x)}
          </text>
        ))}
        {points.length > 1 && <path d={area} fill="url(#area)" />}
        {points.length > 1 && <path d={line} fill="none" stroke="#c8ff2e" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />}
        <line x1={sx(active)} x2={sx(active)} y1={P.t} y2={H - P.b} stroke="#c8ff2e" strokeOpacity="0.3" />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={sx(i)} cy={sy(p.y)} r={i === active ? 6 : 3.5} fill={i === active ? "#c8ff2e" : "#09090b"} stroke="#c8ff2e" strokeWidth="2" />
            <rect
              x={sx(i) - 14}
              y={P.t}
              width={28}
              height={H - P.t - P.b}
              fill="transparent"
              onPointerDown={() => setSel(i)}
              onPointerEnter={() => setSel(i)}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

export function BarChart({ data, unit = "" }: { data: { label: string; value: number; sub?: string }[]; unit?: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="flex h-40 items-end gap-1.5">
      {data.map((d, i) => {
        const h = (d.value / max) * 100;
        const last = i === data.length - 1;
        return (
          <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
            <span className="text-[9px] font-semibold text-muted">{d.value > 0 ? (d.value >= 1000 ? `${formatNumber(d.value / 1000)}k` : formatNumber(d.value, 0)) : ""}</span>
            <div
              className={`w-full rounded-t-md ${last ? "bg-lime" : "bg-lime/35"}`}
              style={{ height: `${Math.max(h, d.value > 0 ? 4 : 1.5)}%` }}
              title={`${formatNumber(d.value)} ${unit}`}
            />
            <span className={`text-[10px] ${last ? "font-bold text-lime" : "text-muted"}`}>{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}
