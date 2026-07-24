"use client";

import { useEffect, useState } from "react";
import {
  motion,
  AnimatePresence,
  useSpring,
  useMotionValueEvent,
} from "framer-motion";
import {
  Crosshair,
  Target,
  AlertTriangle,
  Zap,
  X,
  PanelRightOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
//  Types
// ---------------------------------------------------------------------------

export interface ProblemGroupStat {
  code: "P1" | "P2" | "P3";
  label: string;
  ids: number[];
  flaggedCount: number;
}

export interface AuditCommandCenterProps {
  flaggedCount: number;
  totalFindings: number;       // 7
  correctFlags: number;        // count of flagged IDs that are in EXPECTED_FINDING_IDS
  falsePositives: number;      // count of flaggedIDs NOT in EXPECTED_FINDING_IDS
  missed: number;              // totalFindings - correctFlags
  accuracy: number;            // 0–100 (already hint-penalty adjusted + capped)
  hintPenalty: number;         // in percentage points
  revealed: boolean;
  problemGroups: ProblemGroupStat[];
}

// ---------------------------------------------------------------------------
//  Constants & helpers
// ---------------------------------------------------------------------------

const VISIBILITY_SCROLL_THRESHOLD = 500;

type AccuracyTier = "high" | "mid" | "low";

interface AccuracyStyle {
  text: string;
  stroke: string;
  label: string;
}

function getAccuracyStyle(accuracy: number): AccuracyStyle {
  if (accuracy >= 80) {
    return {
      text: "text-emerald-600",
      stroke: "#10b981", // emerald-500
      label: "Excellent",
    };
  }
  if (accuracy >= 50) {
    return {
      text: "text-amber-600",
      stroke: "#f59e0b", // amber-500
      label: "À améliorer",
    };
  }
  return {
    text: "text-rose-600",
    stroke: "#f43f5e", // rose-500
    label: "Critique",
  };
}

function getAccuracyTier(accuracy: number): AccuracyTier {
  if (accuracy >= 80) return "high";
  if (accuracy >= 50) return "mid";
  return "low";
}

interface GroupColor {
  badge: string;
  segment: string;
}

const GROUP_COLORS: Record<"P1" | "P2" | "P3", GroupColor> = {
  P1: {
    badge: "border-amber-200 bg-amber-50 text-amber-700",
    segment: "bg-amber-400",
  },
  P2: {
    badge: "border-rose-200 bg-rose-50 text-rose-700",
    segment: "bg-rose-400",
  },
  P3: {
    badge: "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700",
    segment: "bg-fuchsia-400",
  },
};

// ---------------------------------------------------------------------------
//  Animated accuracy counter (spring-smoothed)
// ---------------------------------------------------------------------------

function AnimatedAccuracy({ value }: { value: number }) {
  const spring = useSpring(value, { stiffness: 80, damping: 22 });
  const [displayed, setDisplayed] = useState(value);

  useMotionValueEvent(spring, "change", (latest) => {
    setDisplayed(Math.round(latest));
  });

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return <span className="tabular-nums">{displayed}</span>;
}

// ---------------------------------------------------------------------------
//  Circular precision ring (SVG)
// ---------------------------------------------------------------------------

function PrecisionRing({
  accuracy,
  color,
}: {
  accuracy: number;
  color: string;
}) {
  const size = 92;
  const stroke = 5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (accuracy / 100) * circumference;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="absolute inset-0"
      aria-hidden="true"
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="#e2e8f0"
        strokeWidth={stroke}
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ type: "spring", stiffness: 60, damping: 18 }}
      />
    </svg>
  );
}

// ---------------------------------------------------------------------------
//  Main component
// ---------------------------------------------------------------------------

export function AuditCommandCenter({
  flaggedCount,
  totalFindings,
  correctFlags,
  falsePositives,
  missed,
  accuracy,
  hintPenalty,
  revealed,
  problemGroups,
}: AuditCommandCenterProps) {
  const [scrolled, setScrolled] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  // Track scroll position to show the widget past the hero
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > VISIBILITY_SCROLL_THRESHOLD);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const accuracyStyle = getAccuracyStyle(accuracy);
  const tier = getAccuracyTier(accuracy);
  const showWidget = scrolled && !revealed && !dismissed;
  const showReopenButton = scrolled && !revealed && dismissed;

  // Ring background tint per tier (very subtle)
  const ringGlowBg =
    tier === "high"
      ? "bg-emerald-50/50"
      : tier === "mid"
        ? "bg-amber-50/50"
        : "bg-rose-50/50";

  return (
    <div
      className="no-print"
      role="status"
      aria-label="Statistiques d'audit en direct"
    >
      <AnimatePresence>
        {showWidget && (
          <>
            {/* ─────────────────────────────────────────────────────────────
                Desktop widget — right-side floating card
            ────────────────────────────────────────────────────────────── */}
            <motion.div
              key="acc-desktop"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="fixed right-4 top-1/2 z-40 hidden w-[220px] -translate-y-1/2 sm:block"
            >
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-xl backdrop-blur-md">
                {/* Header — LIVE badge + title + dismiss button */}
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/60 px-4 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                      Live
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Command Center
                    </span>
                    <button
                      type="button"
                      onClick={() => setDismissed(true)}
                      aria-label="Masquer le Command Center"
                      className="flex h-5 w-5 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-700"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                {/* Main precision display */}
                <div className="flex flex-col items-center px-4 pt-4 pb-2">
                  <div
                    className={cn(
                      "relative flex h-[92px] w-[92px] items-center justify-center rounded-full",
                      ringGlowBg,
                    )}
                  >
                    <PrecisionRing
                      accuracy={accuracy}
                      color={accuracyStyle.stroke}
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <div className="flex items-baseline">
                        <span
                          className={cn(
                            "text-3xl font-bold leading-none tabular-nums",
                            accuracyStyle.text,
                          )}
                        >
                          <AnimatedAccuracy value={accuracy} />
                        </span>
                        <span
                          className={cn(
                            "ml-0.5 text-sm font-semibold",
                            accuracyStyle.text,
                          )}
                        >
                          %
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="mt-1.5 text-[10px] font-medium uppercase tracking-wider text-slate-500">
                    {accuracyStyle.label}
                  </p>
                </div>

                {/* Stats row — detected vs false positives */}
                <div className="grid grid-cols-2 gap-2 px-4 pt-1 pb-3">
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 px-2.5 py-2">
                    <div className="flex items-center gap-1 text-emerald-700">
                      <Target className="h-3 w-3" aria-hidden="true" />
                      <span className="text-[9px] font-semibold uppercase tracking-wider">
                        Détectées
                      </span>
                    </div>
                    <div className="mt-0.5 text-lg font-bold tabular-nums text-emerald-700">
                      {correctFlags}
                      <span className="text-xs font-medium text-emerald-500">
                        /{totalFindings}
                      </span>
                    </div>
                  </div>
                  <div className="rounded-lg border border-rose-200 bg-rose-50/60 px-2.5 py-2">
                    <div className="flex items-center gap-1 text-rose-700">
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      <span className="text-[9px] font-semibold uppercase tracking-wider">
                        Faux positifs
                      </span>
                    </div>
                    <div className="mt-0.5 text-lg font-bold tabular-nums text-rose-700">
                      {falsePositives}
                    </div>
                  </div>
                </div>

                {/* Problem-group mini progress */}
                <div className="space-y-2 border-t border-slate-100 px-4 py-3">
                  <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                    Progression par problème
                  </p>
                  {problemGroups.map((g) => {
                    const colors = GROUP_COLORS[g.code];
                    const totalInGroup = g.ids.length;
                    const complete = g.flaggedCount === totalInGroup;
                    return (
                      <div
                        key={g.code}
                        className="flex items-center gap-2"
                        title={`${g.label} — ${g.flaggedCount}/${totalInGroup} détectés`}
                      >
                        <span
                          className={cn(
                            "rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold",
                            colors.badge,
                          )}
                        >
                          {g.code}
                        </span>
                        <div className="flex flex-1 gap-0.5">
                          {Array.from({ length: totalInGroup }).map((_, i) => {
                            const lit = i < g.flaggedCount;
                            return (
                              <motion.span
                                key={i}
                                className={cn(
                                  "h-1.5 flex-1 rounded-full transition-colors",
                                  lit
                                    ? "bg-emerald-500"
                                    : "bg-slate-200",
                                )}
                                initial={false}
                                animate={{
                                  backgroundColor: lit
                                    ? "#10b981"
                                    : "#e2e8f0",
                                }}
                                transition={{ duration: 0.25 }}
                              />
                            );
                          })}
                        </div>
                        <span
                          className={cn(
                            "text-[10px] font-semibold tabular-nums",
                            complete
                              ? "text-emerald-600"
                              : "text-slate-500",
                          )}
                        >
                          {g.flaggedCount}/{totalInGroup}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Hint penalty indicator */}
                {hintPenalty > 0 && (
                  <div className="px-4 pb-3">
                    <div className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                      <Zap className="h-3 w-3" aria-hidden="true" />
                      -{hintPenalty}% indices
                    </div>
                  </div>
                )}

                {/* Footer hint */}
                <div className="bg-slate-50/80 px-4 py-1.5 text-center">
                  <p className="text-[9px] text-slate-500">
                    {missed > 0
                      ? `${missed} anomalie${missed > 1 ? "s" : ""} restante${missed > 1 ? "s" : ""} · ${flaggedCount} signalement${flaggedCount > 1 ? "s" : ""}`
                      : "Toutes les anomalies détectées !"}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* ─────────────────────────────────────────────────────────────
                Mobile bar — slim bottom-anchored bar
            ────────────────────────────────────────────────────────────── */}
            <motion.div
              key="acc-mobile"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="fixed bottom-4 left-4 right-4 z-40 sm:hidden"
            >
              <div className="relative rounded-2xl border border-slate-200/80 bg-white/95 px-3 py-2.5 shadow-xl backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setDismissed(true)}
                  aria-label="Masquer le Command Center"
                  className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition-colors hover:bg-slate-100 hover:text-slate-800"
                >
                  <X className="h-3 w-3" />
                </button>
                <div className="flex items-center justify-between gap-3">
                  {/* Precision on left */}
                  <div className="flex items-center gap-1.5">
                    <Crosshair
                      className={cn("h-4 w-4", accuracyStyle.text)}
                      aria-hidden="true"
                    />
                    <div className="flex items-baseline">
                      <span
                        className={cn(
                          "text-xl font-bold tabular-nums",
                          accuracyStyle.text,
                        )}
                      >
                        <AnimatedAccuracy value={accuracy} />
                      </span>
                      <span
                        className={cn(
                          "ml-0.5 text-[10px] font-semibold",
                          accuracyStyle.text,
                        )}
                      >
                        %
                      </span>
                    </div>
                  </div>

                  {/* Middle — detected count */}
                  <div className="flex flex-col items-center text-center">
                    <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                      Détectées
                    </span>
                    <span className="text-sm font-bold tabular-nums text-emerald-700">
                      {correctFlags}/{totalFindings}
                    </span>
                  </div>

                  {/* Right — mini 3-row problem-group indicator */}
                  <div className="flex flex-col gap-0.5">
                    {problemGroups.map((g) => {
                      const colors = GROUP_COLORS[g.code];
                      const lit = g.flaggedCount > 0;
                      const complete = g.flaggedCount === g.ids.length;
                      return (
                        <div
                          key={g.code}
                          className="flex items-center gap-1"
                          title={`${g.label} — ${g.flaggedCount}/${g.ids.length}`}
                        >
                          <span className="text-[8px] font-mono font-bold text-slate-500">
                            {g.code}
                          </span>
                          <span
                            className={cn(
                              "h-1.5 w-8 rounded-full transition-colors",
                              complete
                                ? "bg-emerald-500"
                                : lit
                                  ? colors.segment
                                  : "bg-slate-200",
                            )}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}

        {/* Reopen button — appears after user dismisses the widget */}
        {showReopenButton && (
          <motion.button
            type="button"
            key="acc-reopen"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            onClick={() => setDismissed(false)}
            className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 items-center gap-1.5 rounded-full border border-slate-200 bg-white/90 px-3 py-2 text-xs font-semibold text-slate-700 shadow-lg backdrop-blur-md transition-colors hover:bg-white hover:text-slate-900 sm:flex"
            aria-label="Réouvrir le Command Center"
          >
            <PanelRightOpen className="h-4 w-4 text-emerald-600" />
            Command Center
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
