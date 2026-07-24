"use client";

import { ShieldCheck, BookOpen, Heart } from "lucide-react";

export function AuditFooter() {
  return (
    <footer className="mt-auto border-t border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <span className="text-lg font-bold text-white">Audit Lab</span>
                <span className="ml-2 text-xs text-emerald-400/70 font-medium">TechFinance Corp</span>
              </div>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
              Simulation pédagogique d&apos;audit des contrôles internes IT.
              Conçue pour les étudiants en audit financier — cas pratique SoD,
              PAM et lien avec SOX / COSO. Un outil pour développer l&apos;œil
              critique de l&apos;auditeur face aux systèmes d&apos;information.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400/70">
              Concepts clés
            </p>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-400">
              <li className="transition-colors hover:text-slate-200">Séparation des tâches (SoD)</li>
              <li className="transition-colors hover:text-slate-200">Privileged Access Management</li>
              <li className="transition-colors hover:text-slate-200">ITGC &amp; Application Controls</li>
              <li className="transition-colors hover:text-slate-200">SOX 404 · COSO Framework</li>
              <li className="transition-colors hover:text-slate-200">Maker-Checker · 3-Way Matching</li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400/70">
              Références
            </p>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-400">
              <li className="flex items-center gap-1.5 transition-colors hover:text-slate-200">
                <BookOpen className="h-3.5 w-3.5 text-slate-500" /> Sarbanes-Oxley Act (2002)
              </li>
              <li className="flex items-center gap-1.5 transition-colors hover:text-slate-200">
                <BookOpen className="h-3.5 w-3.5 text-slate-500" /> COSO Internal Control
              </li>
              <li className="flex items-center gap-1.5 transition-colors hover:text-slate-200">
                <BookOpen className="h-3.5 w-3.5 text-slate-500" /> ACFE Fraud Tree
              </li>
              <li className="flex items-center gap-1.5 transition-colors hover:text-slate-200">
                <BookOpen className="h-3.5 w-3.5 text-slate-500" /> MITRE ATT&amp;CK T1078
              </li>
              <li className="flex items-center gap-1.5 transition-colors hover:text-slate-200">
                <BookOpen className="h-3.5 w-3.5 text-slate-500" /> PCAOB Standards
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} Audit Lab — TechFinance Corp (cas
            fictif à but pédagogique).
          </p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              Built with Next.js &amp; shadcn/ui
            </span>
            <span className="flex items-center gap-1">
              <Heart className="h-3 w-3 text-rose-400" />
              Made for audit students
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
