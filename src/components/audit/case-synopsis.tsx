"use client";

import { motion } from "framer-motion";
import {
  Building2,
  AlertTriangle,
  ShieldAlert,
  LockOpen,
  Skull,
  Users,
  ArrowRight,
  FileText,
  CheckCircle2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Props {
  revealed: boolean;
}

const findings = [
  {
    icon: Skull,
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-400",
    title: "Conflit de Séparation des Tâches (SoD)",
    detail:
      "M.Dubois a cumulé 3 tâches incompatibles : création fournisseur, saisie facture, lancement paiement — schéma complet de fraude au fournisseur fictif (ghost vendor).",
  },
  {
    icon: ShieldAlert,
    color: "text-rose-600",
    bg: "bg-rose-50",
    border: "border-rose-400",
    title: "Abus de compte privilégié (PAM)",
    detail:
      "Admin_IT s'est connecté à 03h00 depuis une IP externe (41.203.77.14) et a modifié les droits de M.Dubois sans contrôle des 4 yeux — pattern MITRE ATT&CK T1078.",
  },
  {
    icon: LockOpen,
    color: "text-fuchsia-600",
    bg: "bg-fuchsia-50",
    border: "border-fuchsia-400",
    title: "Contournement de contrôle clé (SOX Override)",
    detail:
      "Admin_IT a débloqué manuellement le paiement bloqué par le contrôle automatique (> 10 000 €), neutralisant un key control SOX — potentiel material weakness.",
  },
];

const nextSteps = [
  {
    icon: FileText,
    text: "Documenter les 3 constats dans le rapport d'audit avec classification SOX 404 (deficiency vs material weakness)",
  },
  {
    icon: Users,
    text: "Implémenter une matrice SoD dans l'ERP avec règles de conflit automatiques (Maker-Checker obligatoire)",
  },
  {
    icon: ShieldAlert,
    text: "Déployer un PAM vault avec MFA, session recording et whitelist IP pour tous les comptes privilégiés",
  },
  {
    icon: CheckCircle2,
    text: "Mettre en place un CCM (continuous controls monitoring) pour détecter les contournements de contrôles en temps réel",
  },
];

export function CaseSynopsis({ revealed }: Props) {
  if (!revealed) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      className="scroll-mt-20 bg-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="rounded-2xl border border-slate-200 shadow-lg overflow-hidden"
        >
          {/* Dark header */}
          <div className="bg-slate-900 px-6 py-5 sm:px-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <Building2 className="h-6 w-6 text-emerald-400" />
                <h2 className="text-xl font-bold text-white">
                  Synthèse du cas — TechFinance Corp
                </h2>
              </div>
              <Badge className="border-rose-500 bg-rose-600 text-white hover:bg-rose-700">
                <AlertTriangle className="mr-1 h-3 w-3" />
                Risque CRITIQUE
              </Badge>
            </div>

            {/* Meta info */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="mt-4 grid grid-cols-3 gap-4 text-center"
            >
              <div className="rounded-lg bg-slate-800/80 px-3 py-2">
                <p className="text-[10px] uppercase tracking-wider text-slate-400">
                  Entité
                </p>
                <p className="mt-0.5 text-sm font-semibold text-emerald-300">
                  TechFinance Corp
                </p>
              </div>
              <div className="rounded-lg bg-slate-800/80 px-3 py-2">
                <p className="text-[10px] uppercase tracking-wider text-slate-400">
                  Période
                </p>
                <p className="mt-0.5 text-sm font-semibold text-emerald-300">
                  15 oct. 2023
                </p>
              </div>
              <div className="rounded-lg bg-slate-800/80 px-3 py-2">
                <p className="text-[10px] uppercase tracking-wider text-slate-400">
                  Périmètre
                </p>
                <p className="mt-0.5 text-sm font-semibold text-emerald-300">
                  ERP financier
                </p>
              </div>
            </motion.div>
          </div>

          {/* Body */}
          <div className="px-6 py-6 sm:px-8">
            {/* Findings count */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
              className="mb-6 flex items-center gap-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-100">
                <span className="text-lg font-bold text-rose-600">3</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Constats d&apos;audit identifiés
                </p>
                <p className="text-xs text-slate-500">
                  Chaque constat représente une deficiency dans le système de
                  contrôle interne
                </p>
              </div>
            </motion.div>

            {/* Key takeaway */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.5 }}
              className="mb-8 rounded-xl bg-slate-50 border border-slate-200 p-4"
            >
              <p className="text-xs uppercase tracking-wider font-semibold text-emerald-600 mb-2">
                Conclusion principale
              </p>
              <p className="text-sm leading-relaxed text-slate-700">
                L&apos;audit de TechFinance Corp révèle une chaîne causale de trois
                vulnérabilités interconnectées : l&apos;abus PAM (MITRE ATT&CK T1078)
                a permis le conflit SoD (ghost vendor), qui a nécessité le
                contournement du contrôle de paiement (material weakness
                potentielle SOX 404). Les contrôles ITGC (accès logique) et les
                contrôles applicatifs (SoD matrix, Maker-Checker) présentent des
                design et operating deficiencies simultanées — COSO #3 est
                <em> broken</em> sur ce périmètre.
              </p>
            </motion.div>

            {/* 3 findings */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.6 }}
              className="mb-8 space-y-3"
            >
              <p className="text-xs uppercase tracking-wider font-semibold text-slate-500 mb-3">
                Constats détaillés
              </p>
              {findings.map((f, i) => {
                const Icon = f.icon;
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.6 + i * 0.1 }}
                    className={cn(
                      "flex items-start gap-3 rounded-lg border-l-4 p-3",
                      f.border,
                      f.bg
                    )}
                  >
                    <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", f.color)} />
                    <div>
                      <p className={cn("text-sm font-semibold", f.color)}>
                        {f.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {f.detail}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>

            {/* Recommended next steps */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.9 }}
              className="rounded-xl bg-emerald-50 border border-emerald-200 p-5"
            >
              <p className="text-xs uppercase tracking-wider font-semibold text-emerald-600 mb-3">
                Actions recommandées
              </p>
              <div className="space-y-3">
                {nextSteps.map((step, i) => {
                  const StepIcon = step.icon;
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 1 + i * 0.1 }}
                      className="flex items-start gap-2"
                    >
                      <ArrowRight className="mt-0.5 h-4 w-4 text-emerald-500 shrink-0" />
                      <div className="flex items-center gap-2">
                        <StepIcon className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                        <p className="text-sm text-slate-700">{step.text}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
