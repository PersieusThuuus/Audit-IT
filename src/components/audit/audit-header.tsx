"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Building2, Calendar, FileSearch, ScrollText } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Props {
  flaggedCount: number;
  totalFindings: number;
}

export function AuditHeader({ flaggedCount, totalFindings }: Props) {
  const pct = totalFindings > 0 ? (flaggedCount / totalFindings) * 100 : 0;

  return (
    <header className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white">
      {/* Grille décorative */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      {/* Halos */}
      <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />
      <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-emerald-400/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-3xl">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Badge className="border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/20">
                <ShieldCheck className="mr-1 h-3 w-3" />
                Audit Lab — Cas pratique
              </Badge>
              <Badge variant="outline" className="border-white/20 text-slate-200">
                ITGC · SoD · PAM
              </Badge>
              <Badge variant="outline" className="border-white/20 text-slate-200">
                SOX 404 · COSO
              </Badge>
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Dossier d&apos;audit{" "}
              <span className="bg-gradient-to-r from-emerald-300 to-teal-200 bg-clip-text text-transparent">
                TechFinance Corp
              </span>
            </h1>
            <p className="mt-3 text-base text-slate-300 sm:text-lg">
              Simulation d&apos;audit des contrôles internes IT — examine le journal
              d&apos;activité ERP, identifie les anomalies, puis découvre l&apos;analyse
              de l&apos;auditeur senior.
            </p>
          </div>

          {/* Indicateur de progression */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="shrink-0 rounded-xl border border-white/15 bg-white/5 p-4 backdrop-blur-sm lg:min-w-[220px]"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Anomalies signalées
            </p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-emerald-300">
              {flaggedCount.toString().padStart(2, "0")}{" "}
              <span className="text-lg text-slate-400">/ {totalFindings}</span>
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300"
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </motion.div>
        </motion.div>

        {/* Méta du dossier */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4"
        >
          {[
            { icon: Building2, label: "Entité auditée", value: "TechFinance Corp" },
            { icon: FileSearch, label: "Périmètre", value: "ERP financier" },
            { icon: Calendar, label: "Période testée", value: "15 oct. 2023" },
            { icon: ScrollText, label: "Mission", value: "ITGC / SoD" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-white/10 bg-white/5 p-3 backdrop-blur-sm"
            >
              <div className="flex items-center gap-2 text-slate-400">
                <item.icon className="h-3.5 w-3.5" />
                <span className="text-[11px] font-medium uppercase tracking-wider">
                  {item.label}
                </span>
              </div>
              <p className="mt-1 text-sm font-semibold text-white">{item.value}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </header>
  );
}
