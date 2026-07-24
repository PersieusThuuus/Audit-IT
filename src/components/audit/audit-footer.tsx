"use client";

import { ShieldCheck, Github, BookOpen } from "lucide-react";

export function AuditFooter() {
  return (
    <footer className="mt-auto border-t border-slate-800 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <span className="font-semibold text-white">Audit Lab</span>
            </div>
            <p className="mt-2 max-w-md text-sm text-slate-400">
              Simulation pédagogique d&apos;audit des contrôles internes IT.
              Conçue pour les étudiants en audit financier — cas pratique SoD,
              PAM et lien avec SOX / COSO.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Concepts clés
            </p>
            <ul className="mt-2 space-y-1 text-sm">
              <li>Séparation des tâches (SoD)</li>
              <li>Privileged Access Management</li>
              <li>ITGC &amp; Application Controls</li>
              <li>SOX 404 · COSO Framework</li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Références
            </p>
            <ul className="mt-2 space-y-1 text-sm">
              <li className="flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" /> Sarbanes-Oxley Act (2002)
              </li>
              <li className="flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" /> COSO Internal Control
              </li>
              <li className="flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" /> ACFE Fraud Tree
              </li>
              <li className="flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" /> MITRE ATT&amp;CK T1078
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-5 text-xs text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} Audit Lab — TechFinance Corp (cas
            fictif à but pédagogique).
          </p>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <Github className="h-3.5 w-3.5" />
              Built with Next.js &amp; shadcn/ui
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
