"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Building2, Calendar, FileSearch, ScrollText, Clock, Flame } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Props {
  flaggedCount: number;
  totalFindings: number;
  timedMode: boolean;
  elapsedSeconds: number;
}

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
}

export function AuditHeader({ flaggedCount, totalFindings, timedMode, elapsedSeconds }: Props) {
  const pct = totalFindings > 0 ? (flaggedCount / totalFindings) * 100 : 0;

  return (
    <header className="relative overflow-hidden border-b border-slate-800 bg-slate-950 text-white">
      {/* Background layers — subtle radial + soft grid */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950" />
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage:
            "radial-gradient(ellipse at top right, black 30%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at top right, black 30%, transparent 75%)",
        }}
      />
      {/* Halos — soft mint & amber, not neon */}
      <div className="absolute -top-40 -right-32 h-[28rem] w-[28rem] rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="absolute -bottom-40 -left-32 h-[28rem] w-[28rem] rounded-full bg-amber-500/5 blur-3xl" />
      {/* Gradient mesh — faint emerald + amber radial overlay */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(at 15% 20%, rgba(16,185,129,0.05) 0px, transparent 45%), radial-gradient(at 85% 80%, rgba(245,158,11,0.05) 0px, transparent 45%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="max-w-3xl">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Badge className="border-emerald-400/30 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/15">
                <ShieldCheck className="mr-1 h-3 w-3" />
                Audit Lab — Cas pratique
              </Badge>
              <Badge variant="outline" className="border-white/15 bg-white/5 text-slate-300">
                ITGC · SoD · PAM
              </Badge>
              <Badge variant="outline" className="border-white/15 bg-white/5 text-slate-300">
                SOX 404 · COSO
              </Badge>
              {timedMode && (
                <Badge className="border-amber-400/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/20">
                  <Flame className="mr-1 h-3 w-3" />
                  Mode chronométré
                </Badge>
              )}
            </div>

            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Dossier d&apos;audit{" "}
              <span className="bg-gradient-to-r from-emerald-200 via-teal-200 to-emerald-100 bg-clip-text text-transparent">
                TechFinance Corp
              </span>
            </h1>
            <p className="mt-4 text-base text-slate-200 sm:text-lg">
              Simulation d&apos;audit des contrôles internes IT — examine le journal
              d&apos;activité ERP, identifie les anomalies, puis découvre l&apos;analyse
              de l&apos;auditeur senior.
            </p>
            {/* Animated gradient accent line */}
            <motion.div
              className="mt-6 h-0.5 w-full max-w-xs rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 opacity-60"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.2, delay: 0.4 }}
              style={{ transformOrigin: "left" }}
            />
          </div>

          {/* Stats cluster — progress + timer in one cohesive card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="shrink-0 rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-md lg:min-w-[260px]"
          >
            <div className={timedMode ? "grid grid-cols-2 gap-3" : "block"}>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  Anomalies signalées
                </p>
                <p className="mt-1 text-3xl font-bold tabular-nums text-emerald-300">
                  {flaggedCount.toString().padStart(2, "0")}{" "}
                  <span className="text-base text-slate-500">/ {totalFindings}</span>
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300"
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              </div>
              {timedMode && (
                <div className="border-l border-white/10 pl-3">
                  <p className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    <Clock className="h-3 w-3" />
                    Temps écoulé
                  </p>
                  <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-amber-300">
                    {formatTime(elapsedSeconds)}
                  </p>
                  <p className="mt-2 text-[10px] text-slate-500">
                    Audit sous pression
                  </p>
                </div>
              )}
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
              className="group rounded-lg border border-white/10 bg-white/[0.03] p-3 backdrop-blur-sm transition-colors hover:border-white/20 hover:bg-white/[0.06]"
            >
              <div className="flex items-center gap-2 text-slate-400">
                <item.icon className="h-3.5 w-3.5 text-emerald-400/70" />
                <span className="text-[10px] font-medium uppercase tracking-wider">
                  {item.label}
                </span>
              </div>
              <p className="mt-1 text-sm font-bold text-white">{item.value}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </header>
  );
}

