"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type DividerVariant = "emerald" | "amber" | "rose" | "fuchsia" | "teal" | "slate";

interface SectionDividerProps {
  /** Visual color theme — defaults to emerald */
  variant?: DividerVariant;
  /** Optional centered label between the two gradient lines */
  label?: string;
  /** Reduces vertical padding (default false) */
  compact?: boolean;
  className?: string;
}

const VARIANT_STYLES: Record<
  DividerVariant,
  { from: string; via: string; to: string; dot: string }
> = {
  emerald: {
    from: "from-emerald-200/60",
    via: "via-emerald-400/40",
    to: "to-emerald-200/60",
    dot: "bg-emerald-500",
  },
  amber: {
    from: "from-amber-200/60",
    via: "via-amber-400/40",
    to: "to-amber-200/60",
    dot: "bg-amber-500",
  },
  rose: {
    from: "from-rose-200/60",
    via: "via-rose-400/40",
    to: "to-rose-200/60",
    dot: "bg-rose-500",
  },
  fuchsia: {
    from: "from-fuchsia-200/60",
    via: "via-fuchsia-400/40",
    to: "to-fuchsia-200/60",
    dot: "bg-fuchsia-500",
  },
  teal: {
    from: "from-teal-200/60",
    via: "via-teal-400/40",
    to: "to-teal-200/60",
    dot: "bg-teal-500",
  },
  slate: {
    from: "from-slate-200/60",
    via: "via-slate-400/40",
    to: "to-slate-200/60",
    dot: "bg-slate-500",
  },
};

/**
 * Premium animated divider between major sections.
 * Renders two horizontal gradient lines that scale in from center,
 * with an optional centered diamond/dot accent.
 */
export function SectionDivider({
  variant = "emerald",
  label,
  compact = false,
  className,
}: SectionDividerProps) {
  const styles = VARIANT_STYLES[variant];
  const padding = compact ? "py-4" : "py-8";

  return (
    <div
      className={cn(
        "no-print mx-auto flex w-full max-w-7xl items-center justify-center px-4",
        padding,
        className,
      )}
      aria-hidden="true"
    >
      <div className="relative flex w-full items-center justify-center gap-3">
        {/* Left gradient line */}
        <motion.div
          className={cn(
            "h-px flex-1 bg-gradient-to-r to-transparent",
            styles.from,
            styles.via,
          )}
          initial={{ scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          style={{ transformOrigin: "right" }}
        />
        {/* Center diamond accent */}
        <motion.div
          className={cn("relative h-2 w-2 rotate-45 rounded-[2px]", styles.dot)}
          initial={{ scale: 0, rotate: -45 }}
          whileInView={{ scale: 1, rotate: 45 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5, delay: 0.2, type: "spring", stiffness: 200 }}
        >
          <span
            className={cn(
              "absolute inset-0 -z-10 rounded-[2px] opacity-50 blur-[3px]",
              styles.dot,
            )}
          />
        </motion.div>
        {/* Optional label */}
        {label ? (
          <motion.span
            className="px-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            {label}
          </motion.span>
        ) : null}
        {/* Second diamond if label is present (symmetry) */}
        {label ? (
          <motion.div
            className={cn("h-2 w-2 rotate-45 rounded-[2px]", styles.dot)}
            initial={{ scale: 0, rotate: -45 }}
            whileInView={{ scale: 1, rotate: 45 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: 0.2, type: "spring", stiffness: 200 }}
          />
        ) : null}
        {/* Right gradient line */}
        <motion.div
          className={cn(
            "h-px flex-1 bg-gradient-to-l from-transparent",
            styles.via,
            styles.to,
          )}
          initial={{ scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          style={{ transformOrigin: "left" }}
        />
      </div>
    </div>
  );
}
