"use client";

import { motion } from "framer-motion";
import {
  Building2,
  Banknote,
  Landmark,
  ShieldAlert,
  Lightbulb,
  Skull,
  AlertTriangle,
  Scale,
  Globe,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
//  Data: 4 real-world fraud/audit case parallels
// ---------------------------------------------------------------------------
interface CaseParallel {
  id: string;
  name: string;
  year: string;
  description: string;
  mappingCode: string;
  mappingLabel: string;
  mappingDescription: string;
  keyLesson: string;
  severity: "critical" | "high" | "major";
  icon: React.ElementType;
  color: {
    accent: string;
    badge: string;
    bg: string;
    text: string;
    severityBadge: string;
    mappingBorder: string;
  };
}

const caseParallels: CaseParallel[] = [
  {
    id: "satyam",
    name: "Satyam Computer Services",
    year: "2009",
    description:
      "Fraude de 1 Md$ — le président Ramalinga Raju a créé des fournisseurs fictifs et falsifié les comptes pendant des années. Les conflits de séparation des tâches ont permis à une seule personne de créer, valider et payer des factures sans contrôle.",
    mappingCode: "P1",
    mappingLabel: "Conflit SoD",
    mappingDescription:
      "M.Dubois cumule les tâches création fournisseur + saisie facture + validation paiement — exactement le schéma Satyam : un seul individu contrôle toute la chaîne de paiement.",
    keyLesson:
      "La SoD est la première ligne de défense contre la fraude fournisseur. Sans elle, un employé malveillant peut créer des ghost vendors et siphonner des fonds.",
    severity: "critical",
    icon: Building2,
    color: {
      accent: "border-amber-500",
      badge: "bg-amber-100 text-amber-700 border-amber-200",
      bg: "bg-amber-50",
      text: "text-amber-700",
      severityBadge: "bg-rose-100 text-rose-700 border-rose-200",
      mappingBorder: "border-amber-200",
    },
  },
  {
    id: "wirecard",
    name: "Wirecard AG",
    year: "2020",
    description:
      "Fraude de 1,9 Md€ — Wirecard a fabriqué des revenus fictifs dans des entités offshore et contourné tous les contrôles internes pendant plus d'une décennie. Les auditeurs externes (EY) n'ont pas vérifié les comptes escrowés.",
    mappingCode: "P3",
    mappingLabel: "Override",
    mappingDescription:
      "Admin_IT débloque manuellement le paiement — Wirecard a aussi contourné ses contrôles internes. Dans les deux cas, un individu avec des privilèges élevés neutralise un contrôle clé.",
    keyLesson:
      "Un contrôle qui peut être contourné par un seul individu n'est pas un contrôle efficace. L'auditeur doit tester la résilience des contrôles face aux overrides.",
    severity: "critical",
    icon: Banknote,
    color: {
      accent: "border-fuchsia-500",
      badge: "bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200",
      bg: "bg-fuchsia-50",
      text: "text-fuchsia-700",
      severityBadge: "bg-rose-100 text-rose-700 border-rose-200",
      mappingBorder: "border-fuchsia-200",
    },
  },
  {
    id: "enron-worldcom",
    name: "Enron & WorldCom",
    year: "2001–2002",
    description:
      "Les scandales Enron (manipulation comptaire, sociétés de chemin) et WorldCom (capitalisation de charges opératoires) ont révélé des failles systémiques dans le contrôle interne — catalyseurs directs de la loi SOX (Sarbanes-Oxley Act).",
    mappingCode: "SOX/COSO",
    mappingLabel: "Référentiel",
    mappingDescription:
      "TechFinance Corp illustre exactement les types de failles (SoD, override, ICFR) que SOX 302/404 et COSO cherchent à prévenir. Le déblocage du paiement est un material weakness typique.",
    keyLesson:
      "SOX et COSO existent parce que des affaires comme Enron et WorldCom ont démontré que les contrôles internes sans test rigoureux sont des façades. L'auditeur ne certifie pas la procédure, il certifie son efficacité.",
    severity: "major",
    icon: Landmark,
    color: {
      accent: "border-emerald-500",
      badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
      bg: "bg-emerald-50",
      text: "text-emerald-700",
      severityBadge: "bg-amber-100 text-amber-700 border-amber-200",
      mappingBorder: "border-emerald-200",
    },
  },
  {
    id: "pam-breach",
    name: "Cas PAM — MITRE ATT&CK T1078",
    year: "Récurrent",
    description:
      "Le tactic T1078 (Valid Accounts) de MITRE ATT&CK décrit l'utilisation de comptes légitimes compromis. L'accès nocturne depuis une IP externe sans MFA ni PAM Vault est un pattern classique de compromission de comptes à privilèges.",
    mappingCode: "P2",
    mappingLabel: "PAM",
    mappingDescription:
      "Admin_IT se connecte à 03h00 depuis une IP externe (41.203.77.14) — pattern T1078 : un compte privilégié utilisé hors politique, sans PAM Vault, sans MFA, hors heures ouvrées.",
    keyLesson:
      "Les comptes à privilèges sont la cible #1 des attaquants. Sans PAM Vault (rotation, session recording) et MFA, un seul compromis permet toute la chaîne d'abus.",
    severity: "high",
    icon: ShieldAlert,
    color: {
      accent: "border-rose-500",
      badge: "bg-rose-100 text-rose-700 border-rose-200",
      bg: "bg-rose-50",
      text: "text-rose-700",
      severityBadge: "bg-rose-100 text-rose-700 border-rose-200",
      mappingBorder: "border-rose-200",
    },
  },
];

const severityLabels = {
  critical: { label: "Critique", icon: Skull },
  high: { label: "Élevé", icon: AlertTriangle },
  major: { label: "Majeur", icon: Scale },
};

// ---------------------------------------------------------------------------
//  Component
// ---------------------------------------------------------------------------
interface Props {
  revealed: boolean;
}

export function RealWorldParallels({ revealed }: Props) {
  if (!revealed) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="scroll-mt-20 border-t border-slate-200 bg-white"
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
          <Badge className="border-amber-200 bg-amber-100 text-amber-700 hover:bg-amber-200">
            <Globe className="mr-1 h-3 w-3" />
            Cas réels
          </Badge>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            Parallèles avec des affaires réelles
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Le scénario TechFinance Corp n&apos;est pas fictionnel — chaque
            problème correspond à un&nbsp;<strong>cas réel documenté</strong>.
            Comprendre ces parallèles permet à l&apos;auditeur de reconnaître les
            patterns dans le terrain.
          </p>
        </motion.div>

        {/* Cards grid */}
        <div className="grid gap-6 sm:grid-cols-2">
          {caseParallels.map((caseItem, i) => {
            const CaseIcon = caseItem.icon;
            const SevIcon = severityLabels[caseItem.severity].icon;

            return (
              <motion.div
                key={caseItem.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                whileHover={{ y: -4 }}
                className={cn(
                  "group rounded-xl border bg-white p-5 shadow-sm transition-shadow hover:shadow-md",
                  "border-l-4",
                  caseItem.color.accent
                )}
              >
                {/* Header row: icon + name + year + severity badge */}
                <div className="flex items-start gap-3 mb-3">
                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                      caseItem.color.bg,
                      caseItem.color.text
                    )}
                  >
                    <CaseIcon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900 truncate">
                        {caseItem.name}
                      </h3>
                      <span className="text-xs font-mono text-slate-500">
                        ({caseItem.year})
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className={cn(
                          "border text-[10px] font-bold",
                          caseItem.color.badge
                        )}
                      >
                        {caseItem.mappingCode}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={cn(
                          "border text-[10px]",
                          caseItem.color.severityBadge
                        )}
                      >
                        <SevIcon className="mr-0.5 h-2.5 w-2.5" />
                        {severityLabels[caseItem.severity].label}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs leading-relaxed text-slate-600 mb-3">
                  {caseItem.description}
                </p>

                {/* Mapping to TechFinance Corp */}
                <div
                  className={cn(
                    "rounded-lg border p-3 mb-3",
                    caseItem.color.bg,
                    caseItem.color.mappingBorder
                  )}
                >
                  <p className="text-[10px] uppercase tracking-wider font-bold text-slate-500 mb-1">
                    Lien avec TechFinance Corp
                  </p>
                  <p className="text-xs leading-relaxed text-slate-700">
                    <strong className={caseItem.color.text}>
                      {caseItem.mappingLabel} ({caseItem.mappingCode})&nbsp;:
                    </strong>{" "}
                    {caseItem.mappingDescription}
                  </p>
                </div>

                {/* Key lesson */}
                <div className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-500 mt-0.5">
                    <Lightbulb className="h-3 w-3" />
                  </span>
                  <p className="text-xs leading-relaxed text-slate-700">
                    <strong>Leçon :</strong> {caseItem.keyLesson}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Closing synthesis */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="mt-8 rounded-xl border border-slate-300 bg-slate-50 p-4"
        >
          <p className="text-sm font-semibold text-slate-900">
            Synthèse : la fiction est la réalité
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            TechFinance Corp synthétise en une journée les&nbsp;
            <strong className="text-amber-700">failles SoD</strong> de Satyam,
            les&nbsp;
            <strong className="text-rose-700">abus PAM</strong> documentés par
            MITRE ATT&CK, les&nbsp;
            <strong className="text-fuchsia-700">contournements de
            contrôle</strong> de Wirecard, et les&nbsp;
            <strong className="text-emerald-700">material weaknesses</strong>{" "}
            qui ont motivé SOX/COSO. L&apos;auditeur qui reconnaît ces patterns
            dans le terrain est celui qui&nbsp;<em>anticipe</em>, pas celui qui{" "}
            <em>réagit</em>.
          </p>
        </motion.div>
      </div>
    </motion.section>
  );
}
