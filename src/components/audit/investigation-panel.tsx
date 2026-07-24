"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, Flag, ChevronRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Props {
  flaggedIds: number[];
  totalFindings: number;
  revealed: boolean;
  onToggleReveal: () => void;
}

// IDs attendus par "problème" (ce que l'auditeur considère comme signalements corrects)
const problemGroups = [
  { code: "P1", label: "Conflit SoD", ids: [3, 4, 6], color: "amber" },
  { code: "P2", label: "Accès PAM suspect", ids: [1, 2], color: "rose" },
  { code: "P3", label: "Contournement", ids: [7, 8], color: "fuchsia" },
];

export function InvestigationPanel({
  flaggedIds,
  totalFindings,
  revealed,
  onToggleReveal,
}: Props) {
  const allExpected = problemGroups.flatMap((g) => g.ids);
  const correctFlags = flaggedIds.filter((id) => allExpected.includes(id)).length;
  const falsePositives = flaggedIds.filter(
    (id) => !allExpected.includes(id)
  ).length;
  const missed = allExpected.filter((id) => !flaggedIds.includes(id)).length;

  return (
    <section id="investigation" className="scroll-mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          {/* Score d'investigation */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-6 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <Flag className="h-5 w-5 text-emerald-600" />
                Tableau de bord de l&apos;investigation
              </h3>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3">
              <Stat
                value={correctFlags}
                label="Anomalies détectées"
                color="emerald"
              />
              <Stat value={falsePositives} label="Faux positifs" color="amber" />
              <Stat value={missed} label="Manquées" color="rose" />
            </div>

            {/* Groupes par problème */}
            <div className="mt-6 space-y-2">
              {problemGroups.map((g) => {
                const found = g.ids.filter((id) => flaggedIds.includes(id)).length;
                const complete = found === g.ids.length;
                return (
                  <div
                    key={g.code}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2"
                  >
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className={cn(
                          "font-mono",
                          g.color === "amber" &&
                            "border-amber-200 bg-amber-50 text-amber-700",
                          g.color === "rose" &&
                            "border-rose-200 bg-rose-50 text-rose-700",
                          g.color === "fuchsia" &&
                            "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700"
                        )}
                      >
                        {g.code}
                      </Badge>
                      <span className="text-sm font-medium text-slate-700">
                        {g.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {g.ids.map((id) => (
                        <span
                          key={id}
                          className={cn(
                            "flex h-5 w-5 items-center justify-center rounded font-mono text-[10px] font-bold",
                            flaggedIds.includes(id)
                              ? "bg-emerald-500 text-white"
                              : "bg-slate-100 text-slate-400"
                          )}
                        >
                          {id}
                        </span>
                      ))}
                      {complete && (
                        <Sparkles className="ml-1 h-3.5 w-3.5 text-emerald-500" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="mt-4 text-xs text-slate-500">
              <strong>Astuce :</strong> un problème peut nécessiter de signaler
              plusieurs logs liés. Réfléchis au <em>scénario</em> derrière chaque
              groupe d&apos;événements.
            </p>
          </motion.div>

          {/* Révélation de l'analyse */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="flex flex-col justify-between rounded-2xl border border-slate-900 bg-slate-900 p-6 text-white shadow-sm"
          >
            <div>
              <div className="flex items-center gap-2 text-emerald-300">
                <Eye className="h-4 w-4" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Rapport de l&apos;auditeur
                </span>
              </div>
              <h3 className="mt-2 text-xl font-bold">
                {revealed
                  ? "Analyse dévoilée"
                  : "Prêt à découvrir l'analyse senior ?"}
              </h3>
              <p className="mt-2 text-sm text-slate-300">
                {revealed
                  ? "Tu peux maintenant lire les 3 constats détaillés ci-dessous, avec les recommandations et le lien aux normes SOX / COSO."
                  : "Une fois ton investigation terminée, révèle l'analyse complète : 3 constats (SoD, PAM, SOX/COSO), recommandations et auto-évaluation."}
              </p>
            </div>

            <div className="mt-6">
              <Button
                onClick={onToggleReveal}
                size="lg"
                className="w-full bg-emerald-500 text-white hover:bg-emerald-400"
              >
                {revealed ? (
                  <>
                    <EyeOff className="mr-2 h-4 w-4" />
                    Masquer l&apos;analyse
                  </>
                ) : (
                  <>
                    <Eye className="mr-2 h-4 w-4" />
                    Révéler l&apos;analyse de l&apos;auditeur
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
              <AnimatePresence>
                {revealed && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-3 text-center text-xs text-slate-400"
                  >
                    Score final :{" "}
                    <span className="font-bold text-emerald-300">
                      {correctFlags}
                    </span>{" "}
                    / {allExpected.length} anomalies correctement identifiées
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Stat({
  value,
  label,
  color,
}: {
  value: number;
  label: string;
  color: "emerald" | "amber" | "rose";
}) {
  const colorMap = {
    emerald: "text-emerald-600 bg-emerald-50 border-emerald-200",
    amber: "text-amber-600 bg-amber-50 border-amber-200",
    rose: "text-rose-600 bg-rose-50 border-rose-200",
  };
  return (
    <div className={cn("rounded-xl border p-3 text-center", colorMap[color])}>
      <div className="text-2xl font-bold tabular-nums">{value}</div>
      <div className="mt-0.5 text-[11px] font-medium leading-tight">{label}</div>
    </div>
  );
}
