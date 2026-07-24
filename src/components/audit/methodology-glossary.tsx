"use client";

import { motion } from "framer-motion";
import {
  BookOpen,
  ShieldHalf,
  KeyRound,
  Settings,
  FileCheck,
  Users,
  ArrowLeftRight,
  Ghost,
  Star,
  AlertTriangle,
  Bug,
  LayoutGrid,
  Scale,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/* ─── Category colour themes ─── */
type Category = "SoD/Contrôles" | "PAM/Accès" | "SOX/COSO/Référentiels" | "Fraude";

const categoryTheme: Record<Category, { badge: string; iconBg: string; iconText: string; cardBorder: string }> = {
  "SoD/Contrôles": {
    badge: "border-amber-200 bg-amber-100 text-amber-700 hover:bg-amber-200",
    iconBg: "bg-amber-100",
    iconText: "text-amber-700",
    cardBorder: "border-amber-200/60",
  },
  "PAM/Accès": {
    badge: "border-rose-200 bg-rose-100 text-rose-700 hover:bg-rose-200",
    iconBg: "bg-rose-100",
    iconText: "text-rose-700",
    cardBorder: "border-rose-200/60",
  },
  "SOX/COSO/Référentiels": {
    badge: "border-purple-200 bg-purple-100 text-purple-700 hover:bg-purple-200",
    iconBg: "bg-purple-100",
    iconText: "text-purple-700",
    cardBorder: "border-purple-200/60",
  },
  "Fraude": {
    badge: "border-fuchsia-200 bg-fuchsia-100 text-fuchsia-700 hover:bg-fuchsia-200",
    iconBg: "bg-fuchsia-100",
    iconText: "text-fuchsia-700",
    cardBorder: "border-fuchsia-200/60",
  },
};

/* ─── Glossary entries ─── */
interface GlossaryEntry {
  term: string;
  acronym: string;
  definition: string;
  category: Category;
  icon: React.ComponentType<{ className?: string }>;
}

const glossaryEntries: GlossaryEntry[] = [
  {
    term: "Séparation des tâches",
    acronym: "SoD",
    definition:
      "Principe selon lequel aucun individu ne doit contrôler toutes les phases d'un processus critique. Prévient la fraude en exigeant plusieurs personnes pour les transactions clés.",
    category: "SoD/Contrôles",
    icon: ShieldHalf,
  },
  {
    term: "Privileged Access Management",
    acronym: "PAM",
    definition:
      "Cadre de contrôle, surveillance et audit des accès aux systèmes critiques par les utilisateurs privilégiés (admins, super-users).",
    category: "PAM/Accès",
    icon: KeyRound,
  },
  {
    term: "IT General Controls",
    acronym: "ITGC",
    definition:
      "Contrôles sur l'environnement IT qui soutiennent le fonctionnement reliable des systèmes d'information (contrôles d'accès, gestion des changements, opérations).",
    category: "SoD/Contrôles",
    icon: Settings,
  },
  {
    term: "Internal Control over Financial Reporting",
    acronym: "ICFR",
    definition:
      "Processus conçu pour fournir une assurance raisonnable sur la fiabilité du reporting financier et la préparation des états financiers (SOX 404).",
    category: "SOX/COSO/Référentiels",
    icon: FileCheck,
  },
  {
    term: "Maker-Checker",
    acronym: "Maker-Checker",
    definition:
      "Principe de double contrôle exigeant que toute transaction ou changement soit initié par une personne et approuvé par une personne différente (principe des 4 yeux).",
    category: "SoD/Contrôles",
    icon: Users,
  },
  {
    term: "3-Way Matching",
    acronym: "3-Way",
    definition:
      "Procédure de contrôle qui rapproche commande, réception de marchandises et facture avant d'autoriser le paiement.",
    category: "SoD/Contrôles",
    icon: ArrowLeftRight,
  },
  {
    term: "Fournisseur fantôme",
    acronym: "Ghost Vendor",
    definition:
      "Fournisseur fictif créé dans le fichier des fournisseurs pour détourner des fonds — un schéma classique de fraude lorsque la SoD est violée.",
    category: "Fraude",
    icon: Ghost,
  },
  {
    term: "Contrôle clé",
    acronym: "Key Control",
    definition:
      "Contrôle critique pour prévenir ou détecter des anomalies significatives dans les états financiers.",
    category: "SoD/Contrôles",
    icon: Star,
  },
  {
    term: "Défaillance significative",
    acronym: "Material Weakness",
    definition:
      "Déficience dans l'ICFR telle qu'il existe une possibilité raisonnable qu'une anomalie significative ne soit pas prévenue ou détectée en temps utile.",
    category: "SOX/COSO/Référentiels",
    icon: AlertTriangle,
  },
  {
    term: "Valid Accounts",
    acronym: "MITRE ATT&CK T1078",
    definition:
      "T1078 — Utilisation de comptes valids par un adversaire pour obtenir un accès initial, une persistance et une élévation de privilèges.",
    category: "PAM/Accès",
    icon: Bug,
  },
  {
    term: "COSO Framework",
    acronym: "COSO",
    definition:
      "Modèle à 5 composantes (Environnement de contrôle, Évaluation des risques, Activités de contrôle, Information & Communication, Surveillance) — reconnu par SEC/PCAOB pour SOX 404.",
    category: "SOX/COSO/Référentiels",
    icon: LayoutGrid,
  },
  {
    term: "Sarbanes-Oxley",
    acronym: "SOX",
    definition:
      "Loi américaine (2002) exigeant la certification CEO/CFO (§302) et l'attestation ICFR (§404) pour les sociétés publiques.",
    category: "SOX/COSO/Référentiels",
    icon: Scale,
  },
];

/* ─── Component ─── */
interface Props {
  revealed: boolean;
}

export function MethodologyGlossary({ revealed }: Props) {
  if (!revealed) return null;

  return (
    <section
      id="glossary"
      className="scroll-mt-20 border-t border-slate-200 bg-gradient-to-b from-slate-50/40 to-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* ── Section header ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-8 max-w-2xl"
        >
          <Badge className="border-purple-200 bg-purple-100 text-purple-700 hover:bg-purple-200">
            <BookOpen className="mr-1 h-3 w-3" />
            Référentiel
          </Badge>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            Méthodologie d&apos;audit — Glossaire des concepts clés
          </h2>
          <p className="mt-2 text-slate-600">
            Les termes et acronymes rencontrés dans cette simulation sont
            expliqués ci-dessous. Chaque définition renvoie au cadre normatif
            ou au type de contrôle concerné — un vocabulaire essentiel pour
            tout auditeur IT et financier.
          </p>
        </motion.div>

        {/* ── Glossary grid ── */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {glossaryEntries.map((entry, i) => {
            const theme = categoryTheme[entry.category];
            const Icon = entry.icon;

            return (
              <motion.div
                key={entry.acronym}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
                className={cn(
                  "group rounded-xl border bg-gradient-to-br from-white to-slate-50/30 p-5 transition-all duration-200",
                  "hover:shadow-lg hover:-translate-y-1",
                  theme.cardBorder
                )}
              >
                {/* ── Card header: icon + acronym + category badge ── */}
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                      theme.iconBg,
                      theme.iconText
                    )}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-900">
                        {entry.acronym}
                      </p>
                      <Badge
                        variant="outline"
                        className={cn("text-[10px] px-1.5 py-0", theme.badge)}
                      >
                        {entry.category}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs font-semibold text-slate-700">
                      {entry.term}
                    </p>
                  </div>
                </div>

                {/* ── Definition ── */}
                <p className="mt-3 text-xs leading-relaxed text-slate-600">
                  {entry.definition}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
