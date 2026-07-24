"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lightbulb, Sparkles, AlertTriangle } from "lucide-react";
import { erpLogs } from "@/lib/audit-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// IDs des anomalies attendues, groupées par problème
const hintGroups = [
  { code: "P1", label: "Conflit SoD", ids: [3, 4, 6] },
  { code: "P2", label: "Accès PAM suspect", ids: [1, 2] },
  { code: "P3", label: "Contournement de contrôle", ids: [7, 8] },
];

interface Props {
  flaggedIds: number[];
  revealed: boolean;
  hintsUsed: number;
  maxHints: number;
  hintPenaltyPct?: number;
  revealedHintIds: number[];
  onUseHint: () => void;
}

export function HintSystem({
  flaggedIds,
  revealed,
  hintsUsed,
  maxHints,
  hintPenaltyPct = 15,
  revealedHintIds,
  onUseHint,
}: Props) {
  const remainingHints = maxHints - hintsUsed;

  // Get the next hint to reveal: first unflagged expected ID not yet hinted
  const getNextHint = () => {
    const allExpected = hintGroups.flatMap((g) => g.ids);
    for (const id of allExpected) {
      if (!flaggedIds.includes(id) && !revealedHintIds.includes(id)) {
        return id;
      }
    }
    return null; // all already flagged or hinted
  };

  const nextHintId = getNextHint();
  const nextHintLog = nextHintId
    ? erpLogs.find((l) => l.id === nextHintId)
    : null;

  // Find which problem group this hint belongs to
  const getHintGroup = (id: number) => {
    return hintGroups.find((g) => g.ids.includes(id));
  };

  if (revealed) return null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-amber-100 text-amber-700">
          <Lightbulb className="h-4 w-4" />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-900">Système d&apos;indices</p>
          <p className="text-[11px] text-slate-500">
            {remainingHints > 0
              ? `${remainingHints} indice(s) restant(s) — chaque indice pénalise ta précision de 15%`
              : "Tous les indices ont été utilisés"}
          </p>
        </div>
      </div>

      {/* Hints already revealed */}
      <AnimatePresence>
        {revealedHintIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="space-y-1.5"
          >
            {revealedHintIds.map((id) => {
              const log = erpLogs.find((l) => l.id === id);
              const group = getHintGroup(id);
              if (!log || !group) return null;
              return (
                <motion.div
                  key={id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={cn(
                    "flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs",
                    group.code === "P1" && "border-amber-200 bg-amber-50",
                    group.code === "P2" && "border-rose-200 bg-rose-50",
                    group.code === "P3" && "border-fuchsia-200 bg-fuchsia-50"
                  )}
                >
                  <Badge
                    variant="outline"
                    className={cn(
                      "font-mono text-[10px]",
                      group.code === "P1" && "border-amber-300 text-amber-700",
                      group.code === "P2" && "border-rose-300 text-rose-700",
                      group.code === "P3" && "border-fuchsia-300 text-fuchsia-700"
                    )}
                  >
                    {group.code}
                  </Badge>
                  <span className="text-slate-700">
                    Regarde le log <strong>#{id}</strong> ({log.time}) —{" "}
                    <span className="font-semibold">{group.label}</span>
                  </span>
                  {flaggedIds.includes(id) ? (
                    <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 ml-auto">
                      <Sparkles className="mr-1 h-3 w-3" />
                      Signalé
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="border-slate-200 text-slate-500 ml-auto">
                      <AlertTriangle className="mr-1 h-3 w-3" />
                      Non signalé
                    </Badge>
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Use hint button */}
      {remainingHints > 0 && nextHintLog && (
        <Button
          variant="outline"
          size="sm"
          onClick={onUseHint}
          className="w-full border-amber-300 bg-amber-50/60 text-amber-800 hover:bg-amber-100 hover:border-amber-400"
        >
          <Lightbulb className="mr-1.5 h-3.5 w-3.5" />
          Utiliser un indice ({remainingHints} restant)
          <Badge variant="outline" className="ml-2 border-amber-300 bg-amber-100 text-amber-700 text-[10px]">
            -{hintPenaltyPct}% précision
          </Badge>
        </Button>
      )}

      {maxHints === 0 && (
        <p className="text-[11px] text-slate-400 italic">
          Mode Manager : aucun indice disponible. Un auditeur confirmé repère
          les anomalies par observation seule !
        </p>
      )}

      {remainingHints === 0 && maxHints > 0 && revealedHintIds.length > 0 && (
        <p className="text-[11px] text-slate-400 italic">
          Tu as utilisé tous tes indices. Utilise-les avec parcimonie — un bon
          auditeur repère les anomalies par observation, pas par indice !
        </p>
      )}
    </div>
  );
}
