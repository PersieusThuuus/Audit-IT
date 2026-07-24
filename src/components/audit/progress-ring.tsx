"use client";

import { motion } from "framer-motion";

interface ProgressRingProps {
  value: number;
  max: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
}

const COLOR_CONFIGS: Record<string, { stroke: string; track: string }> = {
  emerald: { stroke: "stroke-emerald-500", track: "stroke-slate-200" },
  amber: { stroke: "stroke-amber-500", track: "stroke-slate-200" },
  rose: { stroke: "stroke-rose-500", track: "stroke-slate-200" },
  fuchsia: { stroke: "stroke-fuchsia-500", track: "stroke-slate-200" },
};

export function ProgressRing({
  value,
  max,
  size = 80,
  strokeWidth = 6,
  color = "emerald",
}: ProgressRingProps) {
  const config = COLOR_CONFIGS[color] ?? COLOR_CONFIGS.emerald;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = max > 0 ? Math.min(value / max, 1) : 0;
  const strokeDashoffset = circumference * (1 - percentage);

  const viewBoxSize = size;
  const center = size / 2;
  const fontSize = size < 60 ? 9 : size < 100 ? 11 : 13;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      aria-label={`Progression: ${value} sur ${max}`}
      className="inline-block"
    >
      {/* Background track */}
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        strokeWidth={strokeWidth}
        className={config.track}
        opacity={0.3}
      />

      {/* Animated progress arc */}
      <motion.circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference}
        className={config.stroke}
        transform={`rotate(-90 ${center} ${center})`}
        animate={{ strokeDashoffset }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      />

      {/* Center text */}
      <text
        x={center}
        y={center}
        textAnchor="middle"
        dominantBaseline="central"
        className="fill-slate-900 font-bold tabular-nums"
        fontSize={fontSize}
      >
        {value}/{max}
      </text>
    </svg>
  );
}
