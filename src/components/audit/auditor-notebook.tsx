"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { NotebookPen, Flag, Trash2, Download } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { erpLogs } from "@/lib/audit-data";

/* ─── Constants ─── */
const STORAGE_KEY = "audit-lab-notebook-v1";
const DEBOUNCE_MS = 400;
const ACTION_MAX_CHARS = 60;
const PREVIEW_LIMIT = 5;

/* ─── Types ─── */
interface AuditorNotebookProps {
  flaggedIds: number[];
}

interface NotebookState {
  hypothesis: string;
  notes: Record<number, string>;
}

/* ─── Helpers ─── */
const truncate = (str: string, n: number) =>
  str.length > n ? `${str.slice(0, n - 1)}…` : str;

const padId = (id: number) => String(id).padStart(2, "0");

/* ─── Component ─── */
export function AuditorNotebook({ flaggedIds }: AuditorNotebookProps) {
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [hypothesis, setHypothesis] = useState("");
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [showAll, setShowAll] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ── Hydrate from localStorage on mount (SSR-safe: start empty, fill in effect) ── */
  // Legitimate hydration pattern: load persisted client state into React state once on mount.
  // The set-state-in-effect rule is intentionally disabled here — see prior agents' usage
  // (e.g., celebration-overlay.tsx) for the same accepted pattern.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<NotebookState>;
        if (typeof parsed.hypothesis === "string") {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setHypothesis(parsed.hypothesis);
        }
        if (parsed.notes && typeof parsed.notes === "object") {
          const clean: Record<number, string> = {};
          for (const [k, v] of Object.entries(parsed.notes)) {
            const numKey = Number(k);
            if (!Number.isNaN(numKey) && typeof v === "string") {
              clean[numKey] = v;
            }
          }
          setNotes(clean);
        }
      }
    } catch {
      // malformed storage — ignore and start fresh
    }
    setHydrated(true);
  }, []);

  /* ── Debounced persistence (skip until hydrated to avoid overwriting with empty state) ── */
  useEffect(() => {
    if (!hydrated) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        const payload: NotebookState = { hypothesis, notes };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // storage unavailable (private mode, quota) — silently skip
      }
    }, DEBOUNCE_MS);
    return () => {
      if (saveTimer.current) {
        clearTimeout(saveTimer.current);
        saveTimer.current = null;
      }
    };
  }, [hypothesis, notes, hydrated]);

  /* ── Derived values ── */
  const noteCount = useMemo(
    () => Object.values(notes).filter((v) => v.trim().length > 0).length,
    [notes]
  );

  const hasHypothesis = hypothesis.trim().length > 0;
  const totalNotes = noteCount + (hasHypothesis ? 1 : 0);

  // Pulse to invite the student when they've flagged logs but haven't jotted anything yet
  const shouldPulse = flaggedIds.length > 0 && totalNotes === 0;

  /* Filtering logic:
     - Nothing typed yet → show all 10 logs as a discovery aid (first 5 + expand button)
     - User has typed something → show only entries that are flagged OR have a non-empty note */
  const hasAnyContent = totalNotes > 0;
  const candidateLogs = hasAnyContent
    ? erpLogs.filter(
        (log) =>
          flaggedIds.includes(log.id) ||
          (notes[log.id]?.trim().length ?? 0) > 0
      )
    : erpLogs;

  const displayedLogs =
    hasAnyContent || showAll ? candidateLogs : candidateLogs.slice(0, PREVIEW_LIMIT);

  const hasHidden = !hasAnyContent && !showAll && erpLogs.length > PREVIEW_LIMIT;

  /* ── Handlers ── */
  const updateNote = (id: number, value: string) => {
    setNotes((prev) => ({ ...prev, [id]: value }));
  };

  const clearAll = () => {
    setHypothesis("");
    setNotes({});
    setShowAll(false);
  };

  const exportNotes = () => {
    const payload: NotebookState & {
      exportedAt: string;
      flaggedIds: number[];
    } = {
      hypothesis,
      notes,
      exportedAt: new Date().toISOString(),
      flaggedIds,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `audit-notebook-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  /* ── Render ── */
  return (
    <>
      {/* ── Floating button ── */}
      <motion.button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Ouvrir le carnet d'audit"
        aria-haspopup="dialog"
        animate={shouldPulse ? { scale: [1, 1.05, 1] } : { scale: 1 }}
        transition={
          shouldPulse
            ? { duration: 2.5, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.2 }
        }
        className={cn(
          "fixed bottom-24 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full",
          "bg-slate-900 text-white shadow-xl ring-1 ring-slate-700/60",
          "transition-colors duration-200 hover:bg-slate-800 hover:shadow-2xl",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2"
        )}
      >
        <NotebookPen className="h-5 w-5" />
        {totalNotes > 0 && (
          <motion.span
            key={totalNotes}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 18 }}
            className={cn(
              "absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1.5",
              "bg-emerald-500 text-[10px] font-bold text-white ring-2 ring-white"
            )}
          >
            {totalNotes}
          </motion.span>
        )}
      </motion.button>

      {/* ── Slide-out Sheet ── */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="right"
          className="flex w-full flex-col gap-0 p-0 sm:max-w-[480px]"
        >
          {/* ── Header (dark slate) ── */}
          <SheetHeader className="gap-2 border-b border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center gap-3 pr-8">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 ring-1 ring-emerald-500/30">
                <NotebookPen className="h-5 w-5 text-emerald-400" />
              </div>
              <div className="min-w-0">
                <SheetTitle className="text-base font-bold text-white">
                  Carnet d&apos;audit
                </SheetTitle>
                <SheetDescription className="text-xs text-slate-400">
                  Tes observations et hypothèses
                </SheetDescription>
              </div>
            </div>
          </SheetHeader>

          {/* ── Body (scrollable) ── */}
          <ScrollArea className="max-h-[60vh] flex-1">
            <div className="space-y-5 p-5">
              {/* ── Hypothesis ── */}
              <div>
                <label
                  htmlFor="audit-hypothesis"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700"
                >
                  Hypothèse d&apos;audit
                </label>
                <Textarea
                  id="audit-hypothesis"
                  rows={4}
                  value={hypothesis}
                  onChange={(e) => setHypothesis(e.target.value)}
                  placeholder="Quelle est ton hypothèse sur ce qui se passe chez TechFinance Corp ?"
                  className={cn(
                    "min-h-[110px] resize-none border-amber-200 bg-amber-50/40 text-sm text-slate-800",
                    "placeholder:text-amber-700/50",
                    "focus-visible:border-amber-400 focus-visible:ring-amber-200/40"
                  )}
                />
              </div>

              {/* ── Per-log notes ── */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                    Observations par log
                  </p>
                  {noteCount > 0 && (
                    <Badge
                      variant="outline"
                      className="border-emerald-200 bg-emerald-50 text-emerald-700"
                    >
                      {noteCount} note{noteCount > 1 ? "s" : ""}
                    </Badge>
                  )}
                </div>

                {/* Empty-state hint */}
                {!hasAnyContent && (
                  <div className="mb-3 rounded-md border border-amber-200 bg-amber-50/60 px-3 py-2.5 text-xs leading-relaxed text-amber-800">
                    💡 Astuce : note tes observations au fil de ta lecture.
                    L&apos;audit exige toujours une trace écrite du
                    raisonnement.
                  </div>
                )}

                <div className="space-y-3">
                  <AnimatePresence initial={false}>
                    {displayedLogs.map((log, i) => {
                      const flagged = flaggedIds.includes(log.id);
                      const isCritical = log.severity === "critical";
                      const noteValue = notes[log.id] ?? "";

                      return (
                        <motion.div
                          key={log.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{
                            duration: 0.25,
                            delay: i * 0.04,
                            ease: "easeOut",
                          }}
                          className="rounded-lg border border-slate-200 bg-white p-3 transition-shadow duration-200 hover:shadow-sm"
                        >
                          {/* Row header */}
                          <div className="mb-1.5 flex items-center gap-2">
                            <Badge
                              variant="outline"
                              className={cn(
                                "font-mono text-[10px] font-bold",
                                isCritical
                                  ? "border-rose-300 bg-rose-50 text-rose-700"
                                  : "border-slate-300 bg-slate-50 text-slate-700"
                              )}
                            >
                              #{padId(log.id)}
                            </Badge>
                            {flagged && (
                              <Flag className="h-3 w-3 fill-emerald-500 text-emerald-500" />
                            )}
                            {isCritical && (
                              <span
                                aria-label="Criticité élevée"
                                className="h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500"
                              />
                            )}
                            <span className="text-[11px] font-medium text-slate-500">
                              {log.time}
                            </span>
                            <span className="truncate text-[11px] font-semibold text-slate-700">
                              {log.user}
                            </span>
                          </div>

                          {/* Truncated action */}
                          <p
                            className="mb-2 truncate text-xs text-slate-600"
                            title={log.action}
                          >
                            {truncate(log.action, ACTION_MAX_CHARS)}
                          </p>

                          <Textarea
                            rows={2}
                            value={noteValue}
                            onChange={(e) => updateNote(log.id, e.target.value)}
                            placeholder="Observation pour ce log…"
                            className="min-h-[56px] resize-none text-xs"
                          />
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>

                  {hasHidden && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowAll(true)}
                      className="w-full border border-dashed border-slate-300 text-xs text-slate-600 hover:bg-slate-50"
                    >
                      Voir tous les logs ({erpLogs.length})
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </ScrollArea>

          {/* ── Footer ── */}
          <SheetFooter className="flex-row flex-wrap items-center gap-2 border-t border-slate-200 bg-white p-4">
            <span className="mr-auto text-[11px] tabular-nums text-slate-500">
              {hypothesis.length} caractère{hypothesis.length !== 1 ? "s" : ""}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAll}
              className="text-xs text-slate-600 hover:bg-rose-50 hover:text-rose-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Effacer tout
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={exportNotes}
              className="text-xs text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
            >
              <Download className="h-3.5 w-3.5" />
              Exporter
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
