"use client";

import { useMemo, useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Flag,
  FlagOff,
  Clock,
  User,
  Building,
  Activity,
  Globe,
  Moon,
  AlertTriangle,
  Search,
  RotateCcw,
  Eye,
} from "lucide-react";
import { type ErpLog, type Severity } from "@/lib/audit-data";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Props {
  logs: ErpLog[];
  flaggedIds: number[];
  onToggleFlag: (id: number) => void;
  onViewDetail: (id: number) => void;
  revealed: boolean;
}

const severityStyles: Record<
  Severity,
  { dot: string; row: string; badge: string }
> = {
  info: {
    dot: "bg-slate-300",
    row: "",
    badge: "bg-slate-100 text-slate-600 border-slate-200",
  },
  warning: {
    dot: "bg-amber-400",
    row: "bg-amber-50/40",
    badge: "bg-amber-100 text-amber-700 border-amber-200",
  },
  critical: {
    dot: "bg-rose-500",
    row: "bg-rose-50/50",
    badge: "bg-rose-100 text-rose-700 border-rose-200",
  },
};

const problemLabels: Record<string, { short: string; color: string }> = {
  sod: { short: "SoD", color: "bg-amber-100 text-amber-700 border-amber-200" },
  pam: { short: "PAM", color: "bg-rose-100 text-rose-700 border-rose-200" },
  override: { short: "Override", color: "bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200" },
};

export function LogsTable({ logs, flaggedIds, onToggleFlag, onViewDetail, revealed }: Props) {
  const [query, setQuery] = useState("");
  const [onlyFlagged, setOnlyFlagged] = useState(false);
  const [popFlagId, setPopFlagId] = useState<number | null>(null);
  const [popEyeId, setPopEyeId] = useState<number | null>(null);
  const [shimmerRowId, setShimmerRowId] = useState<number | null>(null);
  const shimmerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const filtered = useMemo(() => {
    return logs.filter((l) => {
      if (onlyFlagged && !flaggedIds.includes(l.id)) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        l.user.toLowerCase().includes(q) ||
        l.department.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q) ||
        l.module.toLowerCase().includes(q) ||
        l.ip.toLowerCase().includes(q)
      );
    });
  }, [logs, query, onlyFlagged, flaggedIds]);

  const handleFlag = useCallback((id: number) => {
    setPopFlagId(id);
    onToggleFlag(id);
    setTimeout(() => setPopFlagId(null), 400);
  }, [onToggleFlag]);

  const handleEye = useCallback((id: number) => {
    setPopEyeId(id);
    setTimeout(() => setPopEyeId(null), 300);
    onViewDetail(id);
  }, [onViewDetail]);

  const handleRowHover = useCallback((id: number) => {
    if (shimmerTimerRef.current) clearTimeout(shimmerTimerRef.current);
    setShimmerRowId(id);
    shimmerTimerRef.current = setTimeout(() => setShimmerRowId(null), 800);
  }, []);

  return (
    <section id="logs" className="scroll-mt-20">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white transition-shadow hover:shadow-md hover:shadow-slate-900/30">
                <Activity className="h-4 w-4" />
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Journal d&apos;activité ERP
              </h2>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Extrait du SIEM consolidé — 15 octobre 2023 ·{" "}
              <span className="font-medium text-slate-900">
                {logs.length} entrées
              </span>{" "}
              ·{" "}
              <span className="font-medium text-emerald-700">
                {flaggedIds.length} signalées
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filtrer (utilisateur, module, IP…)"
                className="h-9 w-full pl-8 sm:w-64"
              />
            </div>
            <Button
              variant={onlyFlagged ? "default" : "outline"}
              size="sm"
              onClick={() => setOnlyFlagged((v) => !v)}
              className="h-9"
            >
              <Flag className="mr-1.5 h-3.5 w-3.5" />
              Signalées
            </Button>
            {(query || onlyFlagged) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setQuery("");
                  setOnlyFlagged(false);
                }}
                className="h-9"
              >
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Tableau */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-lg hover:border-slate-300">
          {/* Scan-line surveillance overlay */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-10" aria-hidden="true">
            <motion.div
              className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent"
              animate={{ top: ["0%", "100%", "0%"] }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            />
          </div>

          {/* En-tête colonnes */}
          <div className="hidden grid-cols-[56px_70px_1fr_1fr_1.6fr_1fr_120px_80px] gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 lg:grid">
            <div className="text-center">#</div>
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" /> Heure
            </div>
            <div className="flex items-center gap-1">
              <User className="h-3 w-3" /> Utilisateur
            </div>
            <div className="flex items-center gap-1">
              <Building className="h-3 w-3" /> Département
            </div>
            <div>Action effectuée</div>
            <div className="flex items-center gap-1">
              <Activity className="h-3 w-3" /> Module
            </div>
            <div className="flex items-center gap-1">
              <Globe className="h-3 w-3" /> Adresse IP
            </div>
            <div className="text-right">Actions</div>
          </div>

          {/* Lignes */}
          <div className="divide-y divide-slate-100">
            <AnimatePresence>
              {filtered.map((log, index) => {
                const flagged = flaggedIds.includes(log.id);
                const sev = severityStyles[log.severity];
                const isCritical = log.severity === "critical";
                const shouldPulse = !revealed && isCritical && !flagged;
                const isCriticalRevealed = isCritical && revealed;
                const isShimmerRow = shimmerRowId === log.id;
                const isPopFlag = popFlagId === log.id;
                const isPopEye = popEyeId === log.id;
                return (
                  <motion.button
                    key={log.id}
                    layout
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.04 }}
                    onClick={() => handleFlag(log.id)}
                    onMouseEnter={() => handleRowHover(log.id)}
                    title={`Log #${log.id.toString().padStart(2, "0")} · ${log.time} · ${log.user} — ${log.action}${log.afterHours ? " (hors heures)" : ""}${log.ipSuspicious ? " (IP suspecte)" : ""}`}
                    className={cn(
                      "group relative grid w-full cursor-pointer grid-cols-1 gap-2 px-4 py-3 text-left transition-all duration-200 hover:bg-slate-50 lg:grid-cols-[56px_70px_1fr_1fr_1.6fr_1fr_120px_80px] lg:items-center lg:gap-3 overflow-hidden",
                      sev.row,
                      flagged && "ring-2 ring-inset ring-emerald-400/60 bg-emerald-50/30",
                      shouldPulse && "animate-pulse-subtle",
                      isCriticalRevealed && "animate-critical-glow"
                    )}
                  >
                    {/* Hover shimmer overlay — faint gradient sliding through */}
                    {isShimmerRow && (
                      <span
                        className="animate-shimmer-slide absolute inset-0 z-0 pointer-events-none bg-gradient-to-r from-transparent via-emerald-100/20 to-transparent"
                        aria-hidden="true"
                      />
                    )}

                    {/* Hover accent bar — slides in from left edge with glow */}
                    <motion.span
                      className={cn(
                        "pointer-events-none absolute left-0 top-0 h-full w-0.5 origin-top scale-y-0",
                        flagged ? "bg-emerald-500" : isCritical ? "bg-rose-400" : "bg-slate-400",
                      )}
                      aria-hidden="true"
                      initial={{ scaleY: 0 }}
                      whileHover={{ scaleY: 1 }}
                      transition={{ duration: 0.3 }}
                    />
                    {/* Static accent bar for hover via CSS group-hover as fallback */}
                    <span
                      className={cn(
                        "pointer-events-none absolute left-0 top-0 h-full w-0.5 origin-top scale-y-0 transition-transform duration-300 group-hover:scale-y-100",
                        flagged ? "bg-emerald-500 shadow-[2px_0_6px_rgba(16,185,129,0.3)]" : isCritical ? "bg-rose-400 shadow-[2px_0_6px_rgba(244,63,94,0.25)]" : "bg-slate-400 shadow-[2px_0_4px_rgba(100,116,139,0.15)]",
                      )}
                      aria-hidden="true"
                    />
                    {/* Numéro + pastille gravité */}
                    <div className="flex items-center gap-2 lg:justify-center">
                      <motion.span
                        className={cn("h-2 w-2 shrink-0 rounded-full", sev.dot)}
                        title={log.severity}
                        whileHover={{ scale: 1.6 }}
                        transition={{ type: "spring", stiffness: 400, damping: 15 }}
                      />
                      <span className="font-mono text-xs text-slate-400">
                        #{log.id.toString().padStart(2, "0")}
                      </span>
                    </div>

                    {/* Heure */}
                    <div className="flex items-center gap-1.5 font-mono text-sm font-semibold text-slate-900">
                      {log.afterHours && (
                        <Moon className="h-3.5 w-3.5 text-purple-600" />
                      )}
                      {log.time}
                    </div>

                    {/* Utilisateur */}
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-slate-900">
                        {log.user}
                      </div>
                      {revealed && log.problem && (
                        <Badge
                          variant="outline"
                          className={cn(
                            "mt-0.5 border",
                            problemLabels[log.problem].color
                          )}
                        >
                          {problemLabels[log.problem].short}
                        </Badge>
                      )}
                    </div>

                    {/* Département */}
                    <div className="truncate text-xs text-slate-600">
                      {log.department}
                    </div>

                    {/* Action */}
                    <div className="text-sm text-slate-700">
                      {log.action}
                      {/* Hover-revealed risk indicators (only before reveal) */}
                      {!revealed && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100 lg:hidden">
                          {log.afterHours && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-medium text-purple-700 ring-1 ring-purple-200">
                              <Moon className="h-2.5 w-2.5" /> Hors heures
                            </span>
                          )}
                          {log.ipSuspicious && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-medium text-rose-700 ring-1 ring-rose-200">
                              <AlertTriangle className="h-2.5 w-2.5" /> IP suspecte
                            </span>
                          )}
                          {isCritical && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-medium text-rose-700 ring-1 ring-rose-200">
                              <span className="h-1.5 w-1.5 rounded-full bg-rose-500" /> Critique
                            </span>
                          )}
                          {log.severity === "warning" && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700 ring-1 ring-amber-200">
                              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" /> À surveiller
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Module */}
                    <div className="text-xs font-medium text-slate-600">
                      {log.module}
                    </div>

                    {/* IP */}
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          "font-mono text-xs",
                          log.ipSuspicious
                            ? "font-bold text-rose-600"
                            : "text-slate-600"
                        )}
                      >
                        {log.ip}
                      </span>
                      {log.ipSuspicious && (
                        <AlertTriangle className="h-3.5 w-3.5 text-rose-500" />
                      )}
                    </div>

                    {/* Actions: view detail + flag */}
                    <div className="flex items-center justify-end gap-1">
                      <motion.span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEye(log.id);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.stopPropagation();
                            handleEye(log.id);
                          }
                        }}
                        className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-400 transition-all hover:border-slate-300 hover:text-slate-600 hover:bg-slate-50"
                        title="Voir les détails"
                        animate={isPopEye ? { scale: [1, 1.3, 1] } : { scale: 1 }}
                        transition={{ duration: 0.25, type: "spring", stiffness: 400 }}
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </motion.span>
                      <motion.span
                        className={cn(
                          "flex h-7 w-7 items-center justify-center rounded-md border transition-all",
                          flagged
                            ? "border-emerald-500 bg-emerald-500 text-white"
                            : "border-slate-200 bg-white text-slate-400 group-hover:border-slate-300 group-hover:text-slate-600"
                        )}
                        animate={isPopFlag ? { scale: [1, 1.25, 1] } : { scale: 1 }}
                        transition={{ duration: 0.3, type: "spring", stiffness: 350 }}
                      >
                        {flagged ? (
                          <Flag className="h-3.5 w-3.5" />
                        ) : (
                          <FlagOff className="h-3.5 w-3.5" />
                        )}
                      </motion.span>
                    </div>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>

          {filtered.length === 0 && (
            <div className="px-4 py-12 text-center text-sm text-slate-400">
              Aucune entrée ne correspond au filtre.
            </div>
          )}
        </div>

        {/* Légende */}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-slate-300" /> Information
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-400" /> À surveiller
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-500" /> Critique
          </span>
          <span className="flex items-center gap-1.5">
            <Moon className="h-3 w-3 text-purple-600" /> Hors heures ouvrées
          </span>
          <span className="flex items-center gap-1.5">
            <AlertTriangle className="h-3 w-3 text-rose-500" /> IP inhabituelle
          </span>
          <span className="flex items-center gap-1.5">
            <Eye className="h-3 w-3 text-slate-500" /> Voir détails
          </span>
          {!revealed && (
            <span className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-slate-400">
              <kbd className="font-mono text-[10px] font-bold">1</kbd>–<kbd className="font-mono text-[10px] font-bold">0</kbd> Raccourcis clavier
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
