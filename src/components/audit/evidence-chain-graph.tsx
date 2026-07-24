"use client";

import { Fragment } from "react";
import { motion } from "framer-motion";
import {
  Network,
  Lightbulb,
  ArrowRight,
  ArrowDown,
  Clock,
  User,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type PhaseCode = "P2" | "P1" | "P3";
type EdgeType = "PERMET" | "MENE_A" | "DECLENCHE";

interface LogNode {
  id: number;
  logId: string;
  time: string;
  user: string;
  action: string;
  phase: PhaseCode;
}

interface EvidenceChainGraphProps {
  revealed: boolean;
}

/* ------------------------------------------------------------------ */
/* Static data (causal chain — 7 anomaly logs across 3 phases)         */
/* ------------------------------------------------------------------ */

const phaseOrder: PhaseCode[] = ["P2", "P1", "P3"];

const nodesByPhase: Record<PhaseCode, LogNode[]> = {
  P2: [
    {
      id: 1,
      logId: "#01",
      time: "03:00",
      user: "Admin_IT",
      action:
        "Connexion au module admin hors heures — IP 41.203.77.14",
      phase: "P2",
    },
    {
      id: 2,
      logId: "#02",
      time: "03:08",
      user: "Admin_IT",
      action:
        "Rôle « Validation paiements » accordé à M.Dubois sans contrôle des 4 yeux",
      phase: "P2",
    },
  ],
  P1: [
    {
      id: 3,
      logId: "#03",
      time: "08:12",
      user: "M.Dubois",
      action:
        "Création du fournisseur « ConsultingPro SARL » (potentiel fournisseur fictif)",
      phase: "P1",
    },
    {
      id: 4,
      logId: "#04",
      time: "08:45",
      user: "M.Dubois",
      action: "Saisie de la facture FA-2023-8842 (12 500 €)",
      phase: "P1",
    },
    {
      id: 6,
      logId: "#06",
      time: "10:15",
      user: "M.Dubois",
      action: "Validation et lancement du virement",
      phase: "P1",
    },
  ],
  P3: [
    {
      id: 7,
      logId: "#07",
      time: "10:22",
      user: "Système",
      action: "Blocage automatique — seuil > 10 000 € dépassé",
      phase: "P3",
    },
    {
      id: 8,
      logId: "#08",
      time: "10:40",
      user: "Admin_IT",
      action: "Déblocage manuel (contournement du contrôle clé)",
      phase: "P3",
    },
  ],
};

// In-phase downward edges (between consecutive nodes within a phase)
const inPhaseEdges: Record<PhaseCode, EdgeType[]> = {
  P2: ["PERMET"], // #1 → #2
  P1: ["MENE_A", "MENE_A"], // #3 → #4, #4 → #6
  P3: ["MENE_A"], // #7 → #8
};

// Inter-phase horizontal edges (between last node of source phase and first node of next)
const interPhaseEdges: { type: EdgeType; from: PhaseCode; to: PhaseCode }[] = [
  { type: "PERMET", from: "P2", to: "P1" }, // #2 → #3
  { type: "DECLENCHE", from: "P1", to: "P3" }, // #6 → #7
];

// Mobile flat order: all 7 nodes in causal order
const mobileFlatOrder: LogNode[] = [
  ...nodesByPhase.P2,
  ...nodesByPhase.P1,
  ...nodesByPhase.P3,
];

// Mobile edges: one edge type per pair of consecutive nodes (6 edges total)
const mobileEdges: EdgeType[] = [
  "PERMET", // #1 → #2
  "PERMET", // #2 → #3
  "MENE_A", // #3 → #4
  "MENE_A", // #4 → #6
  "DECLENCHE", // #6 → #7
  "MENE_A", // #7 → #8
];

// Precompute a stable global index per node id for staggered entrance
const NODE_GLOBAL_INDEX: Record<number, number> = (() => {
  const map: Record<number, number> = {};
  let i = 0;
  phaseOrder.forEach((phase) => {
    nodesByPhase[phase].forEach((node) => {
      map[node.id] = i++;
    });
  });
  return map;
})();

/* ------------------------------------------------------------------ */
/* Color & label configs (explicit classes for Tailwind JIT)           */
/* ------------------------------------------------------------------ */

const phaseConfig: Record<
  PhaseCode,
  {
    label: string;
    timeRange: string;
    badge: string;
    accentBorder: string;
    headerBg: string;
    headerText: string;
    dot: string;
    ring: string;
  }
> = {
  P2: {
    label: "Intrusion PAM",
    timeRange: "03:00–03:08",
    badge: "bg-rose-100 text-rose-700 border-rose-200",
    accentBorder: "border-l-rose-400",
    headerBg: "bg-rose-50",
    headerText: "text-rose-700",
    dot: "bg-rose-500",
    ring: "ring-rose-100",
  },
  P1: {
    label: "Conflit SoD",
    timeRange: "08:12–10:15",
    badge: "bg-amber-100 text-amber-700 border-amber-200",
    accentBorder: "border-l-amber-400",
    headerBg: "bg-amber-50",
    headerText: "text-amber-700",
    dot: "bg-amber-500",
    ring: "ring-amber-100",
  },
  P3: {
    label: "Contournement",
    timeRange: "10:22–10:40",
    badge: "bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200",
    accentBorder: "border-l-fuchsia-400",
    headerBg: "bg-fuchsia-50",
    headerText: "text-fuchsia-700",
    dot: "bg-fuchsia-500",
    ring: "ring-fuchsia-100",
  },
};

const edgeConfig: Record<
  EdgeType,
  { label: string; text: string; bg: string; border: string; arrow: string }
> = {
  PERMET: {
    label: "PERMET",
    text: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-200",
    arrow: "text-amber-500",
  },
  MENE_A: {
    label: "MÈNE À",
    text: "text-slate-600",
    bg: "bg-slate-100",
    border: "border-slate-200",
    arrow: "text-slate-400",
  },
  DECLENCHE: {
    label: "DÉCLENCHE",
    text: "text-rose-700",
    bg: "bg-rose-50",
    border: "border-rose-200",
    arrow: "text-rose-500",
  },
};

/* ------------------------------------------------------------------ */
/* Sub-components                                                      */
/* ------------------------------------------------------------------ */

function NodeCard({ node }: { node: LogNode }) {
  const config = phaseConfig[node.phase];
  const index = NODE_GLOBAL_INDEX[node.id];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, delay: index * 0.08, ease: "easeOut" }}
      className={cn(
        "rounded-xl border border-l-4 border-slate-200 bg-white p-3 shadow-sm ring-1 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md",
        config.accentBorder,
        config.ring
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold text-slate-900">
          {node.logId}
        </span>
        <Badge
          variant="outline"
          className={cn("border text-[10px] font-semibold", config.badge)}
        >
          {node.phase}
        </Badge>
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
        <Clock className="h-3 w-3 text-slate-400" aria-hidden="true" />
        <span className="font-mono font-semibold text-slate-700">
          {node.time}
        </span>
      </div>
      <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
        <User className="h-3 w-3 text-slate-400" aria-hidden="true" />
        <span className="font-medium text-slate-700">{node.user}</span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-slate-700">
        {node.action}
      </p>
    </motion.div>
  );
}

function DownArrow({ type, index }: { type: EdgeType; index: number }) {
  const config = edgeConfig[type];
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, delay: index * 0.08 + 0.05 }}
      aria-hidden="true"
      className="flex flex-col items-center gap-0.5 py-1"
    >
      <span
        className={cn(
          "rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider",
          config.text,
          config.bg,
          config.border
        )}
      >
        {config.label}
      </span>
      <ArrowDown className={cn("h-4 w-4", config.arrow)} />
    </motion.div>
  );
}

function RightArrow({ type, index }: { type: EdgeType; index: number }) {
  const config = edgeConfig[type];
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay: index * 0.08 + 0.05 }}
      aria-hidden="true"
      className="flex flex-col items-center gap-0.5"
    >
      <span
        className={cn(
          "rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider",
          config.text,
          config.bg,
          config.border
        )}
      >
        {config.label}
      </span>
      <ArrowRight className={cn("h-5 w-5", config.arrow)} />
    </motion.div>
  );
}

function PhaseHeader({ phase }: { phase: PhaseCode }) {
  const config = phaseConfig[phase];
  const index = phaseOrder.indexOf(phase);
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.08 }}
      className={cn(
        "mb-3 rounded-lg border border-slate-200 px-3 py-2",
        config.headerBg
      )}
    >
      <div className="flex items-center gap-2">
        <span
          className={cn("h-2 w-2 rounded-full", config.dot)}
          aria-hidden="true"
        />
        <span
          className={cn(
            "text-xs font-bold uppercase tracking-wide",
            config.headerText
          )}
        >
          {phase} — {config.label}
        </span>
      </div>
      <p className="mt-0.5 font-mono text-[10px] text-slate-500">
        {config.timeRange}
      </p>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

export function EvidenceChainGraph({ revealed }: EvidenceChainGraphProps) {
  if (!revealed) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="scroll-mt-20 border-t border-slate-200 bg-gradient-to-b from-slate-50 to-white"
      aria-labelledby="evidence-chain-heading"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="mb-8 max-w-3xl">
          <Badge className="border-amber-200 bg-amber-100 text-amber-700 hover:bg-amber-200">
            <Network className="mr-1 h-3 w-3" />
            Chaîne de preuves
          </Badge>
          <h2
            id="evidence-chain-heading"
            className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            Traçabilité de la fraude — Du pivot PAM au déblocage interdit
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            L&apos;auditeur reconstitue la chaîne causale en reliant les logs
            par leurs <strong className="text-slate-800">horodatages</strong>,{" "}
            <strong className="text-slate-800">
              identifiants utilisateur
            </strong>{" "}
            et <strong className="text-slate-800">adresses IP</strong>. Chaque
            flèche matérialise un lien de cause à effet entre deux événements
            ERP.
          </p>
        </div>

        {/* DESKTOP: 3-column horizontal graph (md+) */}
        <div className="hidden md:grid md:grid-cols-[1fr_auto_1.2fr_auto_1fr] md:items-start md:gap-2">
          {phaseOrder.map((phase, phaseIdx) => {
            const nodes = nodesByPhase[phase];
            const interEdge =
              phaseIdx < interPhaseEdges.length
                ? interPhaseEdges[phaseIdx]
                : null;
            const lastNode = nodes[nodes.length - 1];
            const interArrowIndex = NODE_GLOBAL_INDEX[lastNode.id] + 1;

            return (
              <Fragment key={phase}>
                {/* Phase column */}
                <div className="flex flex-col">
                  <PhaseHeader phase={phase} />
                  {nodes.map((node, i) => (
                    <div key={node.id}>
                      <NodeCard node={node} />
                      {i < inPhaseEdges[phase].length && (
                        <DownArrow
                          type={inPhaseEdges[phase][i]}
                          index={NODE_GLOBAL_INDEX[node.id] + 1}
                        />
                      )}
                    </div>
                  ))}
                </div>

                {/* Inter-phase horizontal arrow column (only between phases) */}
                {interEdge && (
                  <div className="flex flex-col items-center justify-center pt-14">
                    <RightArrow type={interEdge.type} index={interArrowIndex} />
                  </div>
                )}
              </Fragment>
            );
          })}
        </div>

        {/* MOBILE: vertical stack (< md) */}
        <div className="flex flex-col gap-1 md:hidden">
          {mobileFlatOrder.map((node, i) => (
            <div key={node.id}>
              <NodeCard node={node} />
              {i < mobileEdges.length && (
                <DownArrow
                  type={mobileEdges[i]}
                  index={NODE_GLOBAL_INDEX[node.id] + 1}
                />
              )}
            </div>
          ))}
        </div>

        {/* Pedagogical closing note */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.6 }}
          className="mt-10 rounded-xl border border-slate-300 bg-slate-50 p-5"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-amber-100 ring-1 ring-amber-200">
              <Lightbulb className="h-5 w-5 text-amber-600" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900">
                Comment l&apos;auditeur reconstitue la chaîne causale
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                L&apos;auditeur croise trois dimensions indépendantes :{" "}
                <strong className="text-slate-800">
                  les horodatages
                </strong>{" "}
                (chronologie des actions),{" "}
                <strong className="text-slate-800">
                  les identifiants utilisateur
                </strong>{" "}
                (un même compte qui cumule des tâches incompatibles) et{" "}
                <strong className="text-slate-800">les adresses IP</strong>{" "}
                (connexion inhabituelle depuis l&apos;extérieur). Ces
                métadonnées transforment des logs isolés en un récit causal
                exploitable.
              </p>
              <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                Sans le log #1 (intrusion initiale à 03:00), toute la chaîne
                n&apos;aurait pas été possible.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
