"use client";

import { motion } from "framer-motion";
import {
  Skull,
  ShieldAlert,
  AlertOctagon,
  Clock,
  Moon,
  LockOpen,
  Flag,
  Crosshair,
  Eye,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface TimelineEntry {
  time: string;
  label: string;
  problem: "sod" | "pam" | "override" | "system" | null;
  severity: "critical" | "warning" | "info" | "success";
  description: string;
}

const timelineEntries: TimelineEntry[] = [
  {
    time: "03:00",
    label: "Connexion nocturne Admin_IT",
    problem: "pam",
    severity: "critical",
    description:
      "Admin_IT se connecte à 03h00 depuis une IP externe (41.203.77.14). Pattern typique d'intrusion.",
  },
  {
    time: "03:08",
    label: "Modification de droits",
    problem: "pam",
    severity: "critical",
    description:
      "Admin_IT ajoute le rôle « Validation paiements » à M.Dubois sans contrôle des 4 yeux.",
  },
  {
    time: "08:12",
    label: "Création fournisseur fictif ?",
    problem: "sod",
    severity: "warning",
    description:
      "M.Dubois crée le fournisseur « ConsultingPro SARL ». Point de départ du conflit SoD.",
  },
  {
    time: "08:45",
    label: "Saisie facture 12 500 €",
    problem: "sod",
    severity: "warning",
    description:
      "M.Dubois saisit la facture FA-2023-8842 (12 500 €) pour le fournisseur qu'il a lui-même créé.",
  },
  {
    time: "10:15",
    label: "Lancement du paiement",
    problem: "sod",
    severity: "critical",
    description:
      "M.Dubois valide et lance le virement — cumul complet des 3 tâches incompatibles.",
  },
  {
    time: "10:22",
    label: "Contrôle automatique bloque",
    problem: "system",
    severity: "success",
    description:
      "Le système bloque le paiement (> 10 000 €). Le key control SOX fonctionne correctement.",
  },
  {
    time: "10:40",
    label: "Déblocage manuel (contournement)",
    problem: "override",
    severity: "critical",
    description:
      "Admin_IT débloque manuellement le paiement — neutralise le contrôle clé SOX.",
  },
];

const problemConfig = {
  pam: {
    label: "PAM",
    color: "border-rose-500",
    bg: "bg-rose-50",
    dot: "bg-rose-500",
    icon: ShieldAlert,
    badge: "bg-rose-100 text-rose-700 border-rose-200",
  },
  sod: {
    label: "SoD",
    color: "border-amber-500",
    bg: "bg-amber-50",
    dot: "bg-amber-500",
    icon: Skull,
    badge: "bg-amber-100 text-amber-700 border-amber-200",
  },
  override: {
    label: "Override",
    color: "border-fuchsia-500",
    bg: "bg-fuchsia-50",
    dot: "bg-fuchsia-500",
    icon: LockOpen,
    badge: "bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200",
  },
  system: {
    label: "Système",
    color: "border-emerald-500",
    bg: "bg-emerald-50",
    dot: "bg-emerald-500",
    icon: Crosshair,
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
  },
};

const severityIcon = {
  critical: Skull,
  warning: AlertOctagon,
  success: Flag,
  info: Eye,
};

interface Props {
  revealed: boolean;
}

export function FraudTimeline({ revealed }: Props) {
  if (!revealed) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="scroll-mt-20 border-t border-slate-200 bg-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 max-w-2xl">
          <Badge className="border-rose-200 bg-rose-100 text-rose-700 hover:bg-rose-200">
            <Clock className="mr-1 h-3 w-3" />
            Chronologie
          </Badge>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            L&apos;histoire de la fraude — vue chronologique
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Comment les 3 problèmes se sont enchaînés le 15 octobre 2023.
            Comprendre le <em>scénario frauduleux</em> est essentiel pour un
            auditeur — les événements ne sont pas isolés, ils forment une chaîne.
          </p>
        </div>

        {/* Timeline */}
        <div className="relative ml-6">
          {/* Vertical line */}
          <div className="absolute left-3 top-0 h-full w-0.5 bg-slate-200" />

          {timelineEntries.map((entry, i) => {
            const config = entry.problem
              ? problemConfig[entry.problem]
              : null;
            const SevIcon = severityIcon[entry.severity];

            return (
              <motion.div
                key={entry.time}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="relative mb-6 pl-10 last:mb-0"
              >
                {/* Timeline dot */}
                <div
                  className={cn(
                    "absolute left-1 top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white shadow-sm",
                    config ? config.dot : "bg-slate-300"
                  )}
                >
                  {config && (
                    <config.icon className="h-2.5 w-2.5 text-white" />
                  )}
                </div>

                {/* Card */}
                <div
                  className={cn(
                    "rounded-xl border bg-white p-3 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5",
                    config ? `border-l-4 ${config.color}` : "border-slate-200"
                  )}
                >
                  <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1 font-mono text-sm font-bold text-slate-900">
                        {entry.time === "03:00" && (
                          <Moon className="h-3.5 w-3.5 text-purple-600" />
                        )}
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {entry.time}
                      </span>
                      <SevIcon
                        className={cn(
                          "h-4 w-4",
                          entry.severity === "critical" && "text-rose-500",
                          entry.severity === "warning" && "text-amber-500",
                          entry.severity === "success" && "text-emerald-500",
                          entry.severity === "info" && "text-slate-400"
                        )}
                      />
                      <span className="text-sm font-semibold text-slate-900">
                        {entry.label}
                      </span>
                    </div>
                    {config && (
                      <Badge variant="outline" className={cn("border text-[10px]", config.badge)}>
                        {config.label}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {entry.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Closing note */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="mt-8 rounded-xl border border-slate-300 bg-slate-50 p-4"
        >
          <p className="text-sm font-semibold text-slate-900">
            Leçon : l&apos;audit n&apos;audit pas des événements isolés
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            La connexion PAM à 03h00 a <strong>permis</strong> le conflit SoD
            (ajout du rôle à M.Dubois), qui a <strong>permis</strong> le
            contournement du contrôle de paiement. C&apos;est une chaîne de
            vulnérabilités — l&apos;auditeur doit tracer le scénario complet, pas
            seulement les symptômes individuels.
          </p>
        </motion.div>
      </div>
    </motion.section>
  );
}
