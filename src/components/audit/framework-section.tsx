"use client";

import { motion } from "framer-motion";
import {
  X,
  Check,
  Layers,
  Network,
  AlertOctagon,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import {
  type SodConflict,
  type CosoMapping,
  type SodMatrixRow,
  type SodTaskKey,
  sodTaskLabels,
  sodExclusivePairs,
} from "@/lib/audit-data";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const statusConfig = {
  broken: {
    label: "Défaillant",
    color: "bg-rose-100 text-rose-700 border-rose-200",
    dot: "bg-rose-500",
    bar: "bg-rose-500",
    pct: 20,
    icon: ShieldAlert,
  },
  weak: {
    label: "Fragile",
    color: "bg-amber-100 text-amber-700 border-amber-200",
    dot: "bg-amber-400",
    bar: "bg-amber-400",
    pct: 55,
    icon: AlertOctagon,
  },
  ok: {
    label: "Conforme",
    color: "bg-emerald-100 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
    bar: "bg-emerald-500",
    pct: 100,
    icon: ShieldCheck,
  },
} as const;

interface Props {
  sodConflicts: SodConflict[];
  cosoMapping: CosoMapping[];
  sodMatrixRows: SodMatrixRow[];
}

// Helper: pour un utilisateur donné, quelles tâches sont en conflit ?
function getUserConflicts(row: SodMatrixRow): Set<SodTaskKey> {
  const conflictTasks = new Set<SodTaskKey>();
  for (const [a, b] of sodExclusivePairs) {
    if (row.tasks[a] && row.tasks[b]) {
      conflictTasks.add(a);
      conflictTasks.add(b);
    }
  }
  return conflictTasks;
}

export function FrameworkSection({
  sodConflicts,
  cosoMapping,
  sodMatrixRows,
}: Props) {
  return (
    <section
      id="frameworks"
      className="scroll-mt-20 border-t border-slate-200 bg-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <Badge className="border-purple-200 bg-purple-100 text-purple-700 hover:bg-purple-200">
            <Layers className="mr-1 h-3 w-3" />
            Cadres normatifs
          </Badge>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            Matrice SoD &amp; mapping COSO
          </h2>
          <p className="mt-2 text-slate-600">
            Deux outils visuels pour ancrer les constats dans les référentiels
            professionnels : la cartographie d&apos;accès (qui fait quoi) et le
            mapping des 5 composantes COSO.
          </p>
        </div>

        {/* === SoD : cartographie 2D === */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                <Network className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Cartographie d&apos;accès — Matrice SoD 2D
                </h3>
                <p className="text-xs text-slate-500">
                  Qui détient quelle tâche ? Les cellules rouges signalent un
                  cumul interdit.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px]">
              <span className="flex items-center gap-1.5">
                <span className="flex h-4 w-4 items-center justify-center rounded bg-emerald-100 text-emerald-700">
                  <Check className="h-3 w-3" />
                </span>
                <span className="text-slate-600">Détenu — OK</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="flex h-4 w-4 items-center justify-center rounded bg-rose-100 text-rose-600 ring-1 ring-inset ring-rose-200">
                  <X className="h-3 w-3" />
                </span>
                <span className="text-slate-600">Conflit SoD</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-4 w-4 rounded border border-slate-200 bg-slate-50" />
                <span className="text-slate-600">Non détenu</span>
              </span>
            </div>
          </div>

          {/* Grille 2D : lignes = utilisateurs, colonnes = tâches */}
          <div className="overflow-x-auto">
            <div className="min-w-[640px]">
              {/* En-tête colonnes */}
              <div className="grid grid-cols-[180px_repeat(6,1fr)] gap-1 border-b border-slate-200 pb-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Utilisateur
                </div>
                {sodTaskLabels.map((t) => (
                  <div
                    key={t.key}
                    className="px-1 text-center text-[10px] font-semibold leading-tight text-slate-500"
                    title={t.label}
                  >
                    {t.short}
                  </div>
                ))}
              </div>

              {/* Lignes utilisateurs */}
              <div className="divide-y divide-slate-100">
                {sodMatrixRows.map((row, ri) => {
                  const conflicts = getUserConflicts(row);
                  const hasConflict = conflicts.size > 0;
                  return (
                    <motion.div
                      key={row.user}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.3, delay: ri * 0.08 }}
                      className="grid grid-cols-[180px_repeat(6,1fr)] items-center gap-1 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {row.user}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">
                          {row.department}
                        </p>
                      </div>
                      {sodTaskLabels.map((t) => {
                        const held = row.tasks[t.key];
                        const isConflict = conflicts.has(t.key);
                        return (
                          <div key={t.key} className="flex justify-center">
                            {held ? (
                              <span
                                className={cn(
                                  "flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold transition-all duration-200 hover:scale-110",
                                  isConflict
                                    ? "bg-rose-100 text-rose-600 ring-1 ring-inset ring-rose-200 hover:bg-rose-200"
                                    : "bg-emerald-100 text-emerald-700 ring-1 ring-inset ring-emerald-200/60 hover:bg-emerald-200"
                                )}
                                title={
                                  isConflict
                                    ? `Conflit SoD : ${t.label}`
                                    : `Détenu : ${t.label}`
                                }
                              >
                                {isConflict ? (
                                  <X className="h-3.5 w-3.5" />
                                ) : (
                                  <Check className="h-3.5 w-3.5" />
                                )}
                              </span>
                            ) : (
                              <span className="h-7 w-7 rounded-md border border-dashed border-slate-200 bg-slate-50/50" />
                            )}
                          </div>
                        );
                      })}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Conflits détectés (légende explicative) */}
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50/60 p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-700">
              <AlertOctagon className="h-3.5 w-3.5" />
              Conflits SoD détectés dans ce cas
            </p>
            <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {sodConflicts.map((c, i) => (
                <li
                  key={i}
                  className="flex items-center gap-2 text-xs text-rose-900"
                >
                  <span className="font-mono font-bold text-rose-500">#{i + 1}</span>
                  <span className="font-semibold">{c.user}</span>
                  <span className="text-rose-400">·</span>
                  <span className="text-rose-800">
                    {c.taskA} <strong>×</strong> {c.taskB}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 text-xs text-emerald-800">
            <span className="font-semibold">Bonne pratique :</span>{" "}
            appliquer un contrôle Maker-Checker (4 yeux) sur chaque couple de
            tâches exclusives. La matrice SoD doit être revue trimestriellement
            via un outil de revue des droits.
          </div>
        </motion.div>

        {/* === COSO : 5 composantes avec barres de santé === */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Mapping COSO — Santé des 5 composantes
              </h3>
              <p className="text-xs text-slate-500">
                Le COSO est le cadre reconnu par la SEC / PCAOB pour SOX 404.
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {cosoMapping.map((m, i) => {
              const cfg = statusConfig[m.status];
              const SIcon = cfg.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: i * 0.06 }}
                  className="rounded-lg border border-slate-200 bg-white p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <span
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-md",
                          cfg.color
                        )}
                      >
                        <SIcon className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {m.component}
                        </p>
                        <p className="text-xs text-slate-500">{m.description}</p>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={cn("shrink-0 border", cfg.color)}
                    >
                      {cfg.label}
                    </Badge>
                  </div>

                  {/* Barre de santé */}
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <motion.div
                      className={cn("h-full rounded-full", cfg.bar)}
                      initial={{ width: 0 }}
                      whileInView={{ width: `${cfg.pct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: 0.2 + i * 0.06 }}
                    />
                  </div>

                  <p className="mt-2 pl-9 text-xs italic text-slate-600">
                    → {m.linkToCase}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Encadré SOX */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mt-6 overflow-hidden rounded-2xl border border-slate-900 bg-slate-900 text-white"
        >
          <div className="grid gap-0 md:grid-cols-[1.4fr_1fr]">
            <div className="p-6">
              <Badge className="border-emerald-400/30 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20">
                Pourquoi auditer l&apos;IT ?
              </Badge>
              <h3 className="mt-3 text-xl font-bold">
                Sans contrôles IT, pas d&apos;assurance d&apos;audit raisonnable
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Les systèmes d&apos;information <strong>génèrent les chiffres</strong>{" "}
                des états financiers. Un auditeur financier audite donc le système
                qui produit les chiffres, pas seulement les chiffres eux-mêmes.
                C&apos;est l&apos;approche <em>risk-based audit</em>.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-0 border-t border-white/10 md:border-l md:border-t-0">
              <div className="border-r border-white/10 p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  SOX 302
                </p>
                <p className="mt-1 text-sm font-semibold text-white">
                  Certification direction
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Le CEO et CFO certifient personnellement la fiabilité des
                  états financiers.
                </p>
              </div>
              <div className="p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  SOX 404
                </p>
                <p className="mt-1 text-sm font-semibold text-white">
                  ICFR + opinion auditeur
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Documentation, tests et certification des contrôles internes
                  sur le reporting financier.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
