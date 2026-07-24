"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

// ── Props ──────────────────────────────────────────────────────────────
interface CelebrationOverlayProps {
  perfectDetection: boolean;
  accuracy: number;
  correctFlags: number;
  totalExpected: number;
}

const SESSION_KEY = "audit-lab-celebration-dismissed";

// ── CSS-based confetti particles ───────────────────────────────────────
const CONFETTI_COLORS = [
  "bg-emerald-400",
  "bg-amber-400",
  "bg-rose-400",
  "bg-teal-400",
  "bg-white",
];

const CONFETTI_PARTICLES = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  left: `${Math.random() * 100}%`,
  delay: `${Math.random() * 1.5}s`,
  duration: `${2 + Math.random() * 2}s`,
  size: `${4 + Math.random() * 8}px`,
  rotation: `${Math.random() * 360}deg`,
}));

// ── Component ──────────────────────────────────────────────────────────
export function CelebrationOverlay({
  perfectDetection,
  accuracy,
  correctFlags,
  totalExpected,
}: CelebrationOverlayProps) {
  const [dismissed, setDismissed] = useState<boolean>(true);
  const [safeToShow, setSafeToShow] = useState(false);

  // Check sessionStorage on mount to avoid re-triggering
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(SESSION_KEY);
      /* eslint-disable-next-line react-hooks/set-state-in-effect */
      setDismissed(stored === "true");
    } catch {
      setDismissed(false);
    }
  }, []);

  // Debounce: delay showing by 500ms to avoid crash during rapid state changes
  useEffect(() => {
    if (perfectDetection && !dismissed) {
      const timer = setTimeout(() => {
        setSafeToShow(true);
      }, 500);
      return () => clearTimeout(timer);
    }
    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    setSafeToShow(false);
  }, [perfectDetection, dismissed]);

  const shouldShow = safeToShow;

  // ── Dismiss overlay ──────────────────────────────────────────────────
  const dismiss = useCallback(() => {
    setDismissed(true);
    try {
      sessionStorage.setItem(SESSION_KEY, "true");
    } catch {
      // silent
    }
  }, []);

  // ── Auto-dismiss after 5 seconds ────────────────────────────────────
  useEffect(() => {
    if (!shouldShow) return;
    const timer = setTimeout(dismiss, 5000);
    return () => clearTimeout(timer);
  }, [shouldShow, dismiss]);

  if (!shouldShow) return null;

  const statsCards = [
    { value: `${correctFlags}/${totalExpected}`, label: "Anomalies", borderColor: "border-emerald-200", bgColor: "bg-emerald-50", textColor: "text-emerald-700", subColor: "text-emerald-600" },
    { value: `${accuracy}%`, label: "Précision", borderColor: "border-teal-200", bgColor: "bg-teal-50", textColor: "text-teal-700", subColor: "text-teal-600" },
  ];

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          key="celebration-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm"
          onClick={dismiss}
          role="dialog"
          aria-modal="true"
          aria-label="Celebration overlay"
        >
          {/* CSS-based confetti particles falling from top */}
          <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
            {CONFETTI_PARTICLES.map((p) => (
              <div
                key={p.id}
                className={cn("absolute rounded-sm animate-confetti-fall", p.color)}
                style={{
                  left: p.left,
                  top: "-20px",
                  width: p.size,
                  height: p.size,
                  animationDelay: p.delay,
                  animationDuration: p.duration,
                  transform: `rotate(${p.rotation})`,
                }}
              />
            ))}
          </div>

          {/* Centered modal card */}
          <motion.div
            key="celebration-modal"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="animate-glow-pulse relative mx-4 max-w-md w-full rounded-2xl border border-emerald-300/30 bg-white p-6 sm:p-8 shadow-2xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Trophy icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100"
            >
              <Trophy className="h-8 w-8 text-emerald-600" />
            </motion.div>

            {/* Title */}
            <motion.h2
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.3 }}
              className="text-2xl sm:text-3xl font-bold text-slate-900"
            >
              Investigation complète ! 🎉
            </motion.h2>

            {/* Subtext */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.3 }}
              className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600"
            >
              Tu as signalé toutes les anomalies avant l&apos;analyse — excellent
              œil d&apos;auditeur !
            </motion.p>

            {/* Stats cards */}
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.3 }}
              className="mt-5 flex items-center justify-center gap-4"
            >
              {statsCards.map((card) => (
                <div
                  key={card.label}
                  className={cn("rounded-xl border px-4 py-2.5", card.borderColor, card.bgColor)}
                >
                  <div className={cn("text-lg font-bold tabular-nums", card.textColor)}>
                    {card.value}
                  </div>
                  <div className={cn("text-[11px] font-medium", card.subColor)}>
                    {card.label}
                  </div>
                </div>
              ))}
            </motion.div>

            {/* Dismiss hint */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              transition={{ delay: 1, duration: 0.4 }}
              className="mt-5 text-xs text-slate-400"
            >
              Se ferme automatiquement ou clique pour continuer
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
