"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import {
  ShieldAlert,
  Skull,
  LockOpen,
  AlertTriangle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ThreatGroup {
  key: "sod" | "pam" | "override";
  label: string;
  icon: typeof Skull;
  color: string;
  bgColor: string;
  borderColor: string;
  severity: number; // 0-100 intensity for radar segment size
  logIds: number[];
  logLabels: string[];
}

const threatGroups: ThreatGroup[] = [
  {
    key: "sod",
    label: "Conflit SoD",
    icon: Skull,
    color: "text-amber-600",
    bgColor: "bg-amber-100",
    borderColor: "border-amber-500",
    severity: 85,
    logIds: [3, 4, 6],
    logLabels: ["Création fournisseur", "Saisie facture", "Lancement paiement"],
  },
  {
    key: "pam",
    label: "Abus PAM",
    icon: ShieldAlert,
    color: "text-rose-600",
    bgColor: "bg-rose-100",
    borderColor: "border-rose-500",
    severity: 90,
    logIds: [1, 2],
    logLabels: ["Connexion nocturne", "Modification de droits"],
  },
  {
    key: "override",
    label: "Contournement",
    icon: LockOpen,
    color: "text-fuchsia-600",
    bgColor: "bg-fuchsia-100",
    borderColor: "border-fuchsia-500",
    severity: 95,
    logIds: [7, 8],
    logLabels: ["Blocage automatique", "Déblocage manuel"],
  },
];

interface Props {
  revealed: boolean;
}

export function RiskRadar({ revealed }: Props) {
  const [activeThreat, setActiveThreat] = useState<ThreatGroup | null>(null);

  useEffect(() => {
    if (!revealed) return;
    const interval = setInterval(() => {
      const idx = Math.floor(Math.random() * threatGroups.length);
      setActiveThreat(threatGroups[idx]);
    }, 3000);
    return () => clearInterval(interval);
  }, [revealed]);

  if (!revealed) return null;

  const cx = 160;
  const cy = 160;
  const maxRadius = 140;

  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      className="scroll-mt-20 bg-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 max-w-2xl">
          <Badge className="border-fuchsia-200 bg-fuchsia-100 text-fuchsia-700 hover:bg-fuchsia-200">
            <AlertTriangle className="mr-1 h-3 w-3" />
            Radar des menaces
          </Badge>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            Cartographie des risques — vue radar
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Distribution des 3 catégories de menaces identifiées. Chaque segment
            reflète la sévérité du risque. Les lignes connectent les logs
            constitutifs de chaque groupe.
          </p>
        </div>

        <div className="flex flex-col items-center gap-8 lg:flex-row lg:items-start lg:gap-12">
          {/* Radar visualization */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="relative flex-shrink-0"
          >
            <svg
              width={320}
              height={320}
              viewBox="0 0 320 320"
              className="overflow-visible"
            >
              {/* Grid circles */}
              {[0.25, 0.5, 0.75, 1].map((scale, i) => (
                <motion.circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r={maxRadius * scale}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth={1}
                  strokeDasharray={i === 3 ? "none" : "4 4"}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.1 * i }}
                />
              ))}

              {/* Cross lines */}
              {[
                { x1: cx - maxRadius, y1: cy, x2: cx + maxRadius, y2: cy },
                { x1: cx, y1: cy - maxRadius, x2: cx, y2: cy + maxRadius },
                { x1: cx - maxRadius * 0.707, y1: cy - maxRadius * 0.707, x2: cx + maxRadius * 0.707, y2: cy + maxRadius * 0.707 },
                { x1: cx - maxRadius * 0.707, y1: cy + maxRadius * 0.707, x2: cx + maxRadius * 0.707, y2: cy - maxRadius * 0.707 },
              ].map((line, i) => (
                <motion.line
                  key={i}
                  {...line}
                  stroke="#e2e8f0"
                  strokeWidth={0.5}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.5 }}
                  transition={{ duration: 0.3, delay: 0.3 }}
                />
              ))}

              {/* Threat segments */}
              {threatGroups.map((group, gi) => {
                // Each threat occupies a 120-degree arc
                const startAngle = gi * 120 - 90; // start from top
                const endAngle = startAngle + 120;
                const severityRadius = maxRadius * (group.severity / 100);
                const isHighlighted = activeThreat?.key === group.key;

                // Generate arc path
                const startRad = (startAngle * Math.PI) / 180;
                const endRad = (endAngle * Math.PI) / 180;
                const sx = cx + severityRadius * Math.cos(startRad);
                const sy = cy + severityRadius * Math.sin(startRad);
                const ex = cx + severityRadius * Math.cos(endRad);
                const ey = cy + severityRadius * Math.sin(endRad);
                const largeArc = 120 > 180 ? 1 : 0;

                const arcPath = `M ${cx} ${cy} L ${sx} ${sy} A ${severityRadius} ${severityRadius} 0 ${largeArc} 1 ${ex} ${ey} Z`;

                // Color mapping
                const colors: Record<string, { fill: string; stroke: string }> = {
                  sod: { fill: "rgba(245, 158, 11, 0.15)", stroke: "#f59e0b" },
                  pam: { fill: "rgba(244, 63, 94, 0.15)", stroke: "#f43f5e" },
                  override: { fill: "rgba(217, 70, 239, 0.15)", stroke: "#d946ef" },
                };
                const colorSet = colors[group.key];

                return (
                  <motion.g key={group.key}>
                    <motion.path
                      d={arcPath}
                      fill={isHighlighted ? colorSet.fill.replace("0.15", "0.35") : colorSet.fill}
                      stroke={colorSet.stroke}
                      strokeWidth={isHighlighted ? 2.5 : 1.5}
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.6, delay: 0.4 + gi * 0.15 }}
                      style={{ transformOrigin: `${cx}px ${cy}px` }}
                    />

                    {/* Pulsing indicator at the mid-angle */}
                    {(() => {
                      const midAngle = (startAngle + 60) * Math.PI / 180;
                      const pulseR = severityRadius * 0.7;
                      const px = cx + pulseR * Math.cos(midAngle);
                      const py = cy + pulseR * Math.sin(midAngle);

                      return (
                        <motion.circle
                          cx={px}
                          cy={py}
                          r={isHighlighted ? 8 : 5}
                          fill={colorSet.stroke}
                          initial={{ scale: 0 }}
                          animate={{
                            scale: [1, 1.4, 1],
                            opacity: [0.9, 0.5, 0.9],
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            delay: 0.5 + gi * 0.15,
                          }}
                        />
                      );
                    })()}
                  </motion.g>
                );
              })}

              {/* Center point */}
              <motion.circle
                cx={cx}
                cy={cy}
                r={4}
                fill="#334155"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.3, delay: 0.5 }}
              />
            </svg>

            {/* Legend around the radar */}
            {threatGroups.map((group, gi) => {
              const startAngle = gi * 120 - 90;
              const midAngle = startAngle + 60;
              const midRad = (midAngle * Math.PI) / 180;
              const labelR = maxRadius + 20;
              const lx = cx + labelR * Math.cos(midRad);
              const ly = cy + labelR * Math.sin(midRad);

              return (
                <motion.div
                  key={group.key}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.6 + gi * 0.1 }}
                  className="absolute text-xs font-semibold"
                  style={{
                    left: `${lx}px`,
                    top: `${ly}px`,
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  <span className={cn("flex items-center gap-1", group.color)}>
                    <group.icon className="h-3.5 w-3.5" />
                    {group.label}
                    <span className="font-mono text-[10px] text-slate-500">
                      ({group.severity}%)
                    </span>
                  </span>
                </motion.div>
              );
            })}
          </motion.div>

          {/* Log connection detail cards */}
          <div className="flex flex-1 flex-col gap-4">
            {threatGroups.map((group, gi) => (
              <motion.div
                key={group.key}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.5 + gi * 0.15 }}
                onClick={() => setActiveThreat(group)}
                className={cn(
                  "cursor-pointer rounded-xl border-l-4 p-4 transition-all hover:-translate-y-0.5 hover:shadow-md",
                  group.borderColor,
                  activeThreat?.key === group.key
                    ? cn("shadow-md ring-1", group.borderColor)
                    : "bg-slate-50 shadow-sm"
                )}
              >
                <div className="flex items-center gap-2">
                  <group.icon className={cn("h-5 w-5", group.color)} />
                  <span className="font-semibold text-slate-900">{group.label}</span>
                  <Badge
                    variant="outline"
                    className={cn(
                      "ml-auto border text-[10px]",
                      group.key === "sod" && "border-amber-300 bg-amber-50 text-amber-700",
                      group.key === "pam" && "border-rose-300 bg-rose-50 text-rose-700",
                      group.key === "override" && "border-fuchsia-300 bg-fuchsia-50 text-fuchsia-700"
                    )}
                  >
                    Sévérité {group.severity}%
                  </Badge>
                </div>

                {/* Connecting lines between logs */}
                <div className="mt-3 flex items-center gap-0">
                  {group.logLabels.map((label, li) => (
                    <div key={li} className="flex items-center">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3, delay: 0.7 + gi * 0.1 + li * 0.05 }}
                        className={cn(
                          "rounded-md px-2 py-1 text-xs font-medium",
                          group.bgColor,
                          group.color
                        )}
                      >
                        <span className="font-mono text-[10px] opacity-60">#{group.logIds[li]}</span>{" "}
                        {label}
                      </motion.div>
                      {li < group.logLabels.length - 1 && (
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 0.2, delay: 0.8 + gi * 0.1 + li * 0.05 }}
                          className={cn("mx-1 h-0.5 w-6", group.key === "sod" ? "bg-amber-400" : group.key === "pam" ? "bg-rose-400" : "bg-fuchsia-400")}
                          style={{ transformOrigin: "left" }}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}

            {/* Connecting chain note */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 1 }}
              className="rounded-xl border border-slate-300 bg-slate-50 p-3"
            >
              <p className="text-xs font-semibold text-slate-700">
                Liaison inter-groupe : les menaces sont interconnectées
              </p>
              <p className="mt-1 text-xs text-slate-500">
                L&apos;abus PAM (03h00) a permis le conflit SoD (ajout du rôle à M.Dubois),
                qui a nécessité le contournement du contrôle (10h40). C&apos;est une chaîne
                causale — chaque menace nourrit la suivante.
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
