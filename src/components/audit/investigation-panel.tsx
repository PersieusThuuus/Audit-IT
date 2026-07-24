"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Eye,
  EyeOff,
  Flag,
  ChevronRight,
  Sparkles,
  RotateCcw,
  Download,
  Printer,
  Timer,
  TimerOff,
  Gauge,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { HintSystem } from "@/components/audit/hint-system";
import { AnimatedCounter } from "@/components/audit/scroll-utils";
import { ProgressRing } from "@/components/audit/progress-ring";
import {
  DIFFICULTY_CONFIG,
  type DifficultyMode,
} from "@/components/audit/difficulty-selector";

interface Props {
  flaggedIds: number[];
  totalFindings: number;
  revealed: boolean;
  timedMode: boolean;
  elapsedSeconds: number;
  hintPenalty: number;
  hintsUsed: number;
  maxHints: number;
  accuracyCap: number;
  difficultyMode: DifficultyMode | null;
  revealedHintIds: number[];
  onToggleReveal: () => void;
  onToggleTimedMode: () => void;
  onReset: () => void;
  onExport: () => void;
  onUseHint: () => void;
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
  timedMode,
  elapsedSeconds,
  hintPenalty,
  hintsUsed,
  maxHints,
  accuracyCap,
  difficultyMode,
  revealedHintIds,
  onToggleReveal,
  onToggleTimedMode,
  onReset,
  onExport,
  onUseHint,
}: Props) {
  const allExpected = problemGroups.flatMap((g) => g.ids);
  const correctFlags = flaggedIds.filter((id) => allExpected.includes(id)).length;
  const falsePositives = flaggedIds.filter(
    (id) => !allExpected.includes(id)
  ).length;
  const missed = allExpected.filter((id) => !flaggedIds.includes(id)).length;
  const rawAccuracy =
    correctFlags + falsePositives > 0
      ? Math.round((correctFlags / (correctFlags + falsePositives)) * 100)
      : 0;
  const accuracy = Math.min(
    accuracyCap,
    Math.max(0, rawAccuracy - hintPenalty)
  );

  return (
    <section id="investigation" className="scroll-mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Unified "Mission Control" container */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          {/* Top bar — title + actions */}
          <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
                <Gauge className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-2xl font-bold tracking-tight text-slate-900">
                  Mission Control
                </h3>
                <p className="text-[11px] text-slate-500">
                  Pilote ton investigation et révèle l&apos;analyse
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Timed mode toggle */}
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5">
                {timedMode ? (
                  <Timer className="h-3.5 w-3.5 text-amber-600" />
                ) : (
                  <TimerOff className="h-3.5 w-3.5 text-slate-400" />
                )}
                <Label htmlFor="timed-mode" className="cursor-pointer text-xs font-medium text-slate-700">
                  Mode chronométré
                </Label>
                <Switch
                  id="timed-mode"
                  checked={timedMode}
                  onCheckedChange={onToggleTimedMode}
                  className="scale-90"
                />
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={onReset}
                className="h-8"
              >
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                Réinitialiser
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={onExport}
                disabled={flaggedIds.length === 0 && !revealed}
                className="h-8"
              >
                <Download className="mr-1.5 h-3.5 w-3.5" />
                Exporter
              </Button>
              {revealed && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.print()}
                  className="h-8"
                >
                  <Printer className="mr-1.5 h-3.5 w-3.5" />
                  Imprimer
                </Button>
              )}
            </div>
          </div>

          {/* Two-pane body */}
          <div className="grid gap-0 lg:grid-cols-[1.3fr_1fr]">
            {/* LEFT — Stats + problem groups */}
            <div className="border-b border-slate-200 p-5 sm:p-6 lg:border-b-0 lg:border-r">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h4 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Flag className="h-4 w-4 text-emerald-600" />
                  Tableau de bord
                </h4>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {difficultyMode && (
                    <Badge
                      variant="outline"
                      className={cn(
                        "border-slate-200 bg-white text-slate-700",
                        difficultyMode === "junior" && "border-emerald-200 bg-emerald-50 text-emerald-700",
                        difficultyMode === "senior" && "border-amber-200 bg-amber-50 text-amber-700",
                        difficultyMode === "manager" && "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700"
                      )}
                      title={`Niveau ${DIFFICULTY_CONFIG[difficultyMode].label} · Plafond ${accuracyCap}% · ${maxHints} indice(s)`}
                    >
                      {DIFFICULTY_CONFIG[difficultyMode].label}
                    </Badge>
                  )}
                  <Badge
                    variant="outline"
                    className="border-slate-200 bg-slate-50 text-slate-600"
                  >
                    Précision : {accuracy}%{hintPenalty > 0 && <span className="ml-1 text-amber-600">(-{hintPenalty}%)</span>}
                    {accuracyCap < 100 && <span className="ml-1 text-slate-400">/ {accuracyCap}%</span>}
                  </Badge>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-4">
                <div className="shrink-0">
                  <ProgressRing value={correctFlags} max={allExpected.length} size={72} strokeWidth={5} color="emerald" />
                </div>
                <div className="grid grid-cols-2 gap-2 flex-1">
                  <Stat value={falsePositives} label="Faux positifs" color="amber" animated />
                  <Stat value={missed} label="Manquées" color="rose" animated />
                </div>
              </div>

              {/* Groupes par problème */}
              <div className="mt-6 border-t border-slate-100 pt-4 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Progression par problème
                </p>
                {problemGroups.map((g) => {
                  const found = g.ids.filter((id) => flaggedIds.includes(id)).length;
                  const complete = found === g.ids.length;
                  const pct = (found / g.ids.length) * 100;
                  return (
                    <div
                      key={g.code}
                      className={cn(
                        "rounded-lg border bg-white p-2.5 transition-colors",
                        complete
                          ? "border-emerald-200 bg-emerald-50/40"
                          : "border-slate-200"
                      )}
                    >
                      <div className="flex items-center justify-between">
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
                      {/* Progress bar */}
                      <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-slate-100">
                        <motion.div
                          className={cn(
                            "h-full rounded-full",
                            complete
                              ? "bg-emerald-500"
                              : g.color === "amber"
                                ? "bg-amber-400"
                                : g.color === "rose"
                                  ? "bg-rose-400"
                                  : "bg-fuchsia-400"
                          )}
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.4 }}
                        />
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

              {/* Hint system */}
              <div className="mt-4 border-t border-slate-200 pt-4">
                <HintSystem
                  flaggedIds={flaggedIds}
                  revealed={revealed}
                  hintsUsed={hintsUsed}
                  maxHints={maxHints}
                  hintPenaltyPct={difficultyMode ? DIFFICULTY_CONFIG[difficultyMode].hintPenaltyPct : 15}
                  revealedHintIds={revealedHintIds}
                  onUseHint={onUseHint}
                />
              </div>
            </div>

            {/* RIGHT — Reveal action */}
            <div className="flex flex-col justify-between bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-5 text-white sm:p-6 relative overflow-hidden">
              <div>
                <div className="flex items-center gap-2 text-emerald-300">
                  <Eye className="h-4 w-4" />
                  <span className="text-[11px] font-bold uppercase tracking-wider">
                    Rapport de l&apos;auditeur
                  </span>
                </div>
                <h4 className="mt-2 text-xl font-bold">
                  {revealed
                    ? "Analyse dévoilée"
                    : "Prêt à découvrir l'analyse senior ?"}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {revealed
                    ? "Tu peux maintenant lire les 3 constats détaillés ci-dessous, avec les recommandations et le lien aux normes SOX / COSO."
                    : "Une fois ton investigation terminée, révèle l'analyse complète : 3 constats (SoD, PAM, SOX/COSO), recommandations et auto-évaluation."}
                </p>

                {timedMode && (
                  <div className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-xs text-amber-200">
                    <Timer className="h-3 w-3" />
                    Temps écoulé :{" "}
                    <span className="font-mono font-bold">
                      {formatTime(elapsedSeconds)}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-6">
                <Button
                  onClick={onToggleReveal}
                  size="lg"
                  className={cn(
                    "h-12 w-full text-base font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all duration-300",
                    revealed
                      ? "bg-emerald-600 hover:bg-emerald-500"
                      : correctFlags >= allExpected.length
                        ? "bg-emerald-500 hover:bg-emerald-400 animate-glow-pulse"
                        : "bg-emerald-500 hover:bg-emerald-400"
                  )}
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
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-3 rounded-lg border border-emerald-400/20 bg-emerald-500/10 p-2.5 text-center"
                    >
                      <p className="text-xs text-slate-300">
                        Score final :{" "}
                        <span className="font-bold text-emerald-300">
                          {correctFlags} / {allExpected.length}
                        </span>{" "}
                        anomalies · précision{" "}
                        <span className="font-bold text-emerald-300">{accuracy}%</span>
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
}

function Stat({
  value,
  label,
  color,
  animated,
}: {
  value: number;
  label: string;
  color: "emerald" | "amber" | "rose";
  animated?: boolean;
}) {
  const colorMap = {
    emerald: "text-emerald-700 bg-emerald-50 border-emerald-200",
    amber: "text-amber-700 bg-amber-50 border-amber-200",
    rose: "text-rose-700 bg-rose-50 border-rose-200",
  };
  return (
    <div className={cn("rounded-xl border p-3 text-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md", colorMap[color])}>
      <div className="text-3xl font-bold tabular-nums">
        {animated ? <AnimatedCounter value={value} className="tabular-nums" /> : value}
      </div>
      <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</div>
    </div>
  );
}
