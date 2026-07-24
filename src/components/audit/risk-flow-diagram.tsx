"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  ShieldAlert,
  Skull,
  LockOpen,
  Link2,
  Lightbulb,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
//  Data: chain of vulnerabilities — PAM → SoD → Override
// ---------------------------------------------------------------------------
interface ChainNode {
  code: string;
  title: string;
  description: string;
  logIds: number[];
  color: {
    badge: string;
    border: string;
    bg: string;
    text: string;
    dot: string;
    icon: string;
    gradientFrom: string;
    gradientTo: string;
  };
  icon: React.ElementType;
}

const chainNodes: ChainNode[] = [
  {
    code: "P2",
    title: "Accès à Privilège Suspect (PAM)",
    description:
      "Connexion nocturne + modification de droits sans 4 yeux — crée le terrain pour le conflit SoD.",
    logIds: [1, 2],
    color: {
      badge: "bg-rose-100 text-rose-700 border-rose-200",
      border: "border-rose-500",
      bg: "bg-rose-50",
      text: "text-rose-700",
      dot: "bg-rose-500",
      icon: "bg-rose-100 text-rose-600",
      gradientFrom: "from-rose-500",
      gradientTo: "to-amber-500",
    },
    icon: ShieldAlert,
  },
  {
    code: "P1",
    title: "Conflit de Séparation des Tâches (SoD)",
    description:
      "Cumul de 3 tâches incompatibles par M.Dubois — rend le contournement de contrôle possible.",
    logIds: [3, 4, 6],
    color: {
      badge: "bg-amber-100 text-amber-700 border-amber-200",
      border: "border-amber-500",
      bg: "bg-amber-50",
      text: "text-amber-700",
      dot: "bg-amber-500",
      icon: "bg-amber-100 text-amber-600",
      gradientFrom: "from-amber-500",
      gradientTo: "to-fuchsia-500",
    },
    icon: Skull,
  },
  {
    code: "P3",
    title: "Contournement de Contrôle (Override)",
    description:
      "Déblocage manuel du paiement par Admin_IT — neutralise le key control SOX.",
    logIds: [7, 8],
    color: {
      badge: "bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200",
      border: "border-fuchsia-500",
      bg: "bg-fuchsia-50",
      text: "text-fuchsia-700",
      dot: "bg-fuchsia-500",
      icon: "bg-fuchsia-100 text-fuchsia-600",
      gradientFrom: "from-fuchsia-500",
      gradientTo: "to-fuchsia-600",
    },
    icon: LockOpen,
  },
];

const enablesLabels = ["PERMET", "PERMET"];

// ---------------------------------------------------------------------------
//  Component
// ---------------------------------------------------------------------------
interface Props {
  revealed: boolean;
}

export function RiskFlowDiagram({ revealed }: Props) {
  if (!revealed) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="scroll-mt-20 border-t border-slate-200"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="mb-6 max-w-2xl"
        >
          <Badge className="border-fuchsia-200 bg-fuchsia-100 text-fuchsia-700 hover:bg-fuchsia-200">
            <Link2 className="mr-1 h-3 w-3" />
            Chaîne de vulnérabilités
          </Badge>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            Comment les 3 problèmes sont&nbsp;<em>causalement liés</em>
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Chaque problème est un&nbsp;<strong>prérequis</strong> pour le
            suivant — sans PAM, le conflit SoD n&apos;aurait pas pu se
            constituer ; sans SoD, le contournement n&apos;aurait pas de
            transaction à débloquer.
          </p>
        </motion.div>

        {/* === Dark slate container (like SOX box) === */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="overflow-hidden rounded-2xl border border-slate-900 bg-slate-900 text-white"
        >
          {/* Inner padding */}
          <div className="p-6 sm:p-8">
            {/* Flow diagram — responsive: vertical on mobile, horizontal on desktop */}
            <div className="flex flex-col items-center gap-4 md:flex-row md:items-stretch md:gap-0">
              {chainNodes.map((node, i) => {
                const NodeIcon = node.icon;
                return (
                  <div
                    key={node.code}
                    className="flex flex-col items-center gap-4 md:flex-row md:gap-0"
                  >
                    {/* Node card */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.85 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.5,
                        delay: i * 0.15,
                        type: "spring",
                        stiffness: 120,
                      }}
                      className={cn(
                        "w-full min-w-0 rounded-xl border-2 bg-white p-4 shadow-lg transition-all hover:shadow-xl hover:-translate-y-1 md:w-[260px]",
                        node.color.border
                      )}
                    >
                      {/* Code badge + icon row */}
                      <div className="flex items-center gap-2 mb-2">
                        <Badge
                          variant="outline"
                          className={cn(
                            "border text-[11px] font-bold px-1.5",
                            node.color.badge
                          )}
                        >
                          {node.code}
                        </Badge>
                        <span
                          className={cn(
                            "flex h-6 w-6 items-center justify-center rounded-md",
                            node.color.icon
                          )}
                        >
                          <NodeIcon className="h-3.5 w-3.5" />
                        </span>
                        <span
                          className={cn(
                            "text-sm font-bold truncate",
                            node.color.text
                          )}
                        >
                          {node.title.split("(")[0]}
                        </span>
                      </div>

                      {/* Description */}
                      <p className="text-xs leading-relaxed text-slate-600 mb-3">
                        {node.description}
                      </p>

                      {/* Log IDs badges */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 mr-1">
                          Logs&nbsp;:
                        </span>
                        {node.logIds.map((id) => (
                          <span
                            key={id}
                            className={cn(
                              "inline-flex h-5 min-w-[22px] items-center justify-center rounded-md px-1 text-[11px] font-bold font-mono",
                              node.color.badge
                            )}
                          >
                            #{id}
                          </span>
                        ))}
                      </div>
                    </motion.div>

                    {/* Arrow between nodes (only if not the last node) */}
                    {i < chainNodes.length - 1 && (
                      <motion.div
                        initial={{ opacity: 0, x: -8 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 0.4,
                          delay: i * 0.15 + 0.3,
                        }}
                        className={cn(
                          "flex items-center justify-center gap-1.5",
                          "my-2 md:my-0 md:mx-3 md:flex-col md:gap-1"
                        )}
                      >
                        {/* Gradient arrow */}
                        <div
                          className={cn(
                            "h-0.5 w-12 rounded-full md:h-12 md:w-0.5",
                            "bg-gradient-to-r",
                            chainNodes[i].color.gradientFrom,
                            chainNodes[i + 1].color.gradientTo
                          )}
                        />

                        {/* Animated "enables" label */}
                        <motion.span
                          animate={{ opacity: [0.6, 1, 0.6] }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                          className={cn(
                            "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md whitespace-nowrap",
                            "bg-slate-800 text-slate-200 border border-slate-700"
                          )}
                        >
                          {enablesLabels[i]}
                        </motion.span>

                        {/* Arrow head icon */}
                        <ArrowRight
                          className={cn(
                            "h-4 w-4 text-slate-400",
                            "md:rotate-90"
                          )}
                        />
                      </motion.div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Pedagogical note */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.5 }}
              className="mt-6 rounded-xl border border-slate-700 bg-slate-800/60 p-4"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-300">
                  <Lightbulb className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-100">
                    Leçon clé : l&apos;audit traque les&nbsp;
                    <span className="text-emerald-300">chaînes causales</span>,
                    pas les symptômes isolés
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    PAM <strong className="text-rose-300">permet</strong> SoD :
                    sans la modification de droits (log #2), M.Dubois n&apos;aurait
                    jamais pu cumuler les tâches incompatibles. SoD{" "}
                    <strong className="text-amber-300">permet</strong> Override :
                    sans le conflit et le paiement bloqué (logs #6–#7), il n&apos;y
                    aurait rien à débloquer. L&apos;auditeur doit{" "}
                    <em>tracer le scénario complet</em> — chaque maillon est une
                    condition nécessaire pour le suivant. Rompre{" "}
                    <strong className="text-fuchsia-300">un seul maillon</strong>{" "}
                    (ex. : PAM Vault + MFA) aurait empêché toute la chaîne.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
