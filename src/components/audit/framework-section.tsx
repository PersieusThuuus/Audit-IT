"use client";

import { motion } from "framer-motion";
import { X, Check, Layers, Network } from "lucide-react";
import { type SodConflict, type CosoMapping } from "@/lib/audit-data";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const statusConfig = {
  broken: {
    label: "Défaillant",
    color: "bg-rose-100 text-rose-700 border-rose-200",
    dot: "bg-rose-500",
  },
  weak: {
    label: "Fragile",
    color: "bg-amber-100 text-amber-700 border-amber-200",
    dot: "bg-amber-400",
  },
  ok: {
    label: "Conforme",
    color: "bg-emerald-100 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
  },
} as const;

export function FrameworkSection({
  sodConflicts,
  cosoMapping,
}: {
  sodConflicts: SodConflict[];
  cosoMapping: CosoMapping[];
}) {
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
            professionnels : la matrice d&apos;incompatibilité des tâches et le
            mapping des 5 composantes COSO.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Matrice SoD */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                <Network className="h-4 w-4" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                Matrice d&apos;incompatibilité des tâches (SoD)
              </h3>
            </div>
            <p className="mb-4 text-sm text-slate-600">
              Les couples de tâches ci-dessous <strong>ne doivent jamais</strong>{" "}
              être cumulés par un même utilisateur. Tous sont violés dans ce cas.
            </p>

            <div className="overflow-hidden rounded-xl border border-slate-200">
              <div className="grid grid-cols-[1fr_auto_1fr_auto] gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <div>Tâche A</div>
                <div />
                <div>Tâche B</div>
                <div className="text-right">Statut</div>
              </div>
              <div className="divide-y divide-slate-100">
                {sodConflicts.map((c, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: i * 0.06 }}
                    className="grid grid-cols-[1fr_auto_1fr_auto] items-center gap-2 px-3 py-2.5"
                  >
                    <span className="text-sm font-medium text-slate-700">
                      {c.taskA}
                    </span>
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                      <X className="h-3 w-3" />
                    </span>
                    <span className="text-sm font-medium text-slate-700">
                      {c.taskB}
                    </span>
                    <div className="flex items-center justify-end gap-1.5">
                      <Badge
                        variant="outline"
                        className="bg-rose-50 text-rose-700 border-rose-200"
                      >
                        <X className="mr-1 h-3 w-3" />
                        Violé
                      </Badge>
                    </div>
                  </motion.div>
                ))}
              </div>
              <div className="border-t border-slate-200 bg-emerald-50/50 px-3 py-2 text-xs text-emerald-700">
                <span className="font-semibold">Bonne pratique :</span>{" "}
                appliquer un contrôle Maker-Checker (4 yeux) sur chaque couple.
              </div>
            </div>
          </motion.div>

          {/* Mapping COSO */}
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
              <h3 className="text-lg font-bold text-slate-900">
                Mapping COSO — 5 composantes
              </h3>
            </div>
            <p className="mb-4 text-sm text-slate-600">
              Le COSO est le cadre reconnu par la SEC / PCAOB pour SOX 404. Voici
              comment nos constats affectent chacune des 5 composantes.
            </p>

            <div className="space-y-2">
              {cosoMapping.map((m, i) => {
                const cfg = statusConfig[m.status];
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: i * 0.06 }}
                    className={cn(
                      "rounded-lg border bg-white p-3",
                      cfg.color.split(" ")[2]
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2">
                        <span
                          className={cn(
                            "mt-1 h-2 w-2 shrink-0 rounded-full",
                            cfg.dot
                          )}
                        />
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
                        {m.status === "ok" && (
                          <Check className="mr-1 h-3 w-3" />
                        )}
                        {cfg.label}
                      </Badge>
                    </div>
                    <p className="mt-1.5 pl-4 text-xs italic text-slate-600">
                      → {m.linkToCase}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Encadré SOX */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mt-6 rounded-2xl border border-slate-900 bg-slate-900 p-6 text-white"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-bold">
                Pourquoi un auditeur financier s&apos;intéresse-t-il à l&apos;IT ?
              </h3>
              <p className="mt-1 max-w-2xl text-sm text-slate-300">
                Parce que les systèmes d&apos;information <strong>génèrent les
                chiffres</strong> des états financiers. Sans maîtrise des contrôles
                IT (ITGC + Application Controls), aucune assurance d&apos;audit
                raisonnable ne peut être émise.
              </p>
            </div>
            <div className="grid shrink-0 grid-cols-2 gap-2">
              <div className="rounded-lg border border-white/15 bg-white/5 p-3 text-center">
                <p className="text-[11px] uppercase tracking-wider text-slate-400">
                  SOX 302
                </p>
                <p className="text-xs font-semibold text-emerald-300">
                  Certification direction
                </p>
              </div>
              <div className="rounded-lg border border-white/15 bg-white/5 p-3 text-center">
                <p className="text-[11px] uppercase tracking-wider text-slate-400">
                  SOX 404
                </p>
                <p className="text-xs font-semibold text-emerald-300">
                  ICFR + opinion auditeur
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
