"use client";

import { ShieldCheck, BookOpen, Heart, KeyRound, Users, Shield, Settings, LayoutGrid, Scale, ArrowLeftRight, Ghost, Bug } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const conceptItems = [
  { icon: Users, label: "Séparation des tâches (SoD)" },
  { icon: Shield, label: "Privileged Access Management" },
  { icon: Settings, label: "ITGC & Application Controls" },
  { icon: LayoutGrid, label: "SOX 404 · COSO Framework" },
  { icon: ArrowLeftRight, label: "Maker-Checker · 3-Way Matching" },
  { icon: Ghost, label: "Ghost Vendor · Fraude ACFE" },
  { icon: KeyRound, label: "PAM Vault · JIT Access" },
  { icon: Bug, label: "MITRE ATT&CK T1078" },
];

const referenceItems = [
  { icon: BookOpen, label: "Sarbanes-Oxley Act (2002)" },
  { icon: BookOpen, label: "COSO Internal Control Framework" },
  { icon: BookOpen, label: "ACFE Fraud Tree" },
  { icon: BookOpen, label: "MITRE ATT&CK T1078" },
  { icon: BookOpen, label: "PCAOB Standards" },
  { icon: BookOpen, label: "ISO 27001 (Annexe A.9)" },
  { icon: Scale, label: "NF EN ISO 19011 (Audit)" },
];

export function AuditFooter() {
  return (
    <>
      {/* Transition bridge — gradient fade from white content to dark footer */}
      <div className="h-16 bg-gradient-to-b from-white via-slate-100/80 to-slate-900" />

      <footer className="mt-auto bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 text-slate-300 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8 lg:px-10">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
            {/* Branding column — wider gap from links */}
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-400/20">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-xl font-bold text-white">Audit Lab</span>
                  <Badge className="ml-2 border-emerald-400/30 bg-emerald-500/10 text-emerald-300 text-xs font-medium">TechFinance Corp</Badge>
                </div>
              </div>
              <p className="mt-4 max-w-lg text-sm leading-[1.65] text-slate-400">
                Simulation pédagogique d&apos;audit des contrôles internes IT.
                Conçue pour les étudiants en audit financier — cas pratique SoD,
                PAM et lien avec SOX / COSO. Un outil pour développer l&apos;œil
                critique de l&apos;auditeur face aux systèmes d&apos;information.
              </p>
              <div className="mt-5 flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-white/5 px-2.5 py-1 text-xs text-slate-400 ring-1 ring-white/10">
                  Built with Next.js &amp; shadcn/ui
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md bg-rose-500/10 px-2.5 py-1 text-xs text-rose-300 ring-1 ring-rose-400/20">
                  <Heart className="h-3 w-3" />
                  Made for audit students
                </span>
              </div>
            </div>

            {/* Concepts column — with icons for consistency */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400/80">
                Concepts clés
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                {conceptItems.map((item) => (
                  <li key={item.label} className="flex items-center gap-2 transition-colors hover:text-slate-200">
                    <item.icon className="h-3.5 w-3.5 text-emerald-400/60 shrink-0" />
                    {item.label}
                  </li>
                ))}
              </ul>
            </div>

            {/* References column */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400/80">
                Références
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                {referenceItems.map((item) => (
                  <li key={item.label} className="flex items-center gap-2 transition-colors hover:text-slate-200">
                    <item.icon className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                    {item.label}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800/60 pt-8 text-xs text-slate-500 sm:flex-row">
            <p className="text-slate-500/80">
              © {new Date().getFullYear()} Audit Lab — TechFinance Corp (cas
              fictif à but pédagogique). Aucune donnée réelle.
            </p>
            <p className="text-slate-500/60">
              Simulation SoD · PAM · SOX/COSO — v5
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
