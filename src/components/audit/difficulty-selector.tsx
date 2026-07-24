"use client";

import { motion, type Variants } from "framer-motion";
import {
  Briefcase,
  CheckCircle2,
  Crown,
  GraduationCap,
  Lightbulb,
  Lock,
  type LucideIcon,
  Sprout,
  Target,
  TrendingDown,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type DifficultyMode = "junior" | "senior" | "manager";

export const DIFFICULTY_CONFIG: Record<
  DifficultyMode,
  {
    label: string;
    description: string;
    maxHints: number;
    accuracyCap: number;
    hintPenaltyPct: number;
    icon: LucideIcon;
    accentColor: string;
  }
> = {
  junior: {
    label: "Junior",
    description: "3 indices disponibles · Précision plafonnée à 85%",
    maxHints: 3,
    accuracyCap: 85,
    hintPenaltyPct: 10,
    icon: Sprout,
    accentColor: "emerald",
  },
  senior: {
    label: "Senior",
    description: "2 indices · Précision plafonnée à 95%",
    maxHints: 2,
    accuracyCap: 95,
    hintPenaltyPct: 15,
    icon: Briefcase,
    accentColor: "amber",
  },
  manager: {
    label: "Manager",
    description: "Aucun indice · Précision 100% possible",
    maxHints: 0,
    accuracyCap: 100,
    hintPenaltyPct: 0,
    icon: Crown,
    accentColor: "fuchsia",
  },
};

// Static class lookup so Tailwind's compiler keeps these utility classes
// (dynamic string interpolation like `ring-${accent}-500` would be purged).
const ACCENT_STYLES: Record<
  string,
  {
    iconWrap: string;
    selectedRing: string;
    selectedBorder: string;
    check: string;
    statIcon: string;
  }
> = {
  emerald: {
    iconWrap: "bg-emerald-100 text-emerald-700",
    selectedRing: "ring-emerald-500",
    selectedBorder: "border-emerald-500",
    check: "text-emerald-600",
    statIcon: "text-emerald-600",
  },
  amber: {
    iconWrap: "bg-amber-100 text-amber-700",
    selectedRing: "ring-amber-500",
    selectedBorder: "border-amber-500",
    check: "text-amber-600",
    statIcon: "text-amber-600",
  },
  fuchsia: {
    iconWrap: "bg-fuchsia-100 text-fuchsia-700",
    selectedRing: "ring-fuchsia-500",
    selectedBorder: "border-fuchsia-500",
    check: "text-fuchsia-600",
    statIcon: "text-fuchsia-600",
  },
};

const containerVariants: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0 },
};

interface DifficultySelectorProps {
  currentMode: DifficultyMode | null;
  onModeChange: (mode: DifficultyMode) => void;
  isLocked: boolean; // true once student has flagged at least one log or used any hint
}

export function DifficultySelector({
  currentMode,
  onModeChange,
  isLocked,
}: DifficultySelectorProps) {
  const modes = Object.keys(DIFFICULTY_CONFIG) as DifficultyMode[];

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Section wrapper with padding */}
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50/30 p-4 sm:p-6 shadow-sm transition-shadow hover:shadow-md">
      {/* Section header */}
      <div className="flex flex-col gap-2">
        <div>
          <Badge
            variant="outline"
            className="border-slate-200 bg-slate-50 text-slate-600"
          >
            <GraduationCap className="h-3 w-3" />
            Niveau d&apos;expérience
          </Badge>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
          Choisis ton niveau d&apos;audit
        </h2>
        <p className="text-sm text-slate-600 max-w-2xl">
          Ton choix détermine les indices disponibles et le plafond de
          précision. Verrouillé dès le premier signalement.
        </p>
      </div>

      {/* Cards grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4"
      >
        {modes.map((mode) => {
          const config = DIFFICULTY_CONFIG[mode];
          const styles = ACCENT_STYLES[config.accentColor];
          const Icon = config.icon;
          const isSelected = currentMode === mode;
          const isDisabled = isLocked && !isSelected;

          return (
            <motion.button
              key={mode}
              variants={cardVariants}
              type="button"
              onClick={() => {
                if (isLocked) return;
                onModeChange(mode);
              }}
              aria-pressed={isSelected}
              aria-disabled={isLocked}
              className={cn(
                "relative text-left rounded-xl border bg-white p-4 sm:p-5 transition-all duration-200",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2",
                !isLocked &&
                  "hover:shadow-md hover:-translate-y-0.5 cursor-pointer",
                isSelected
                  ? cn(
                      "ring-2 ring-offset-2",
                      styles.selectedRing,
                      styles.selectedBorder,
                    )
                  : "border-slate-200",
                isDisabled && "opacity-60 cursor-not-allowed",
              )}
            >
              {/* Selected check badge */}
              {isSelected && (
                <CheckCircle2
                  className={cn(
                    "absolute top-3 right-3 h-5 w-5",
                    styles.check,
                  )}
                  aria-label="Niveau sélectionné"
                />
              )}

              {/* Icon in tinted circular background */}
              <div
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-full",
                  styles.iconWrap,
                )}
              >
                <Icon className="h-6 w-6" />
              </div>

              {/* Title + description */}
              <h3 className="mt-3 text-lg font-bold text-slate-900">
                {config.label}
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                {config.description}
              </p>

              {/* Mini-stats */}
              <ul className="mt-4 space-y-1.5">
                <li className="flex items-center gap-2 text-xs text-slate-600">
                  <Lightbulb
                    className={cn("h-3.5 w-3.5", styles.statIcon)}
                  />
                  <span>
                    {config.maxHints === 0
                      ? "Aucun indice"
                      : `${config.maxHints} indice(s) max`}
                  </span>
                </li>
                <li className="flex items-center gap-2 text-xs text-slate-600">
                  <Target className={cn("h-3.5 w-3.5", styles.statIcon)} />
                  <span>Plafond {config.accuracyCap}%</span>
                </li>
                <li className="flex items-center gap-2 text-xs text-slate-600">
                  <TrendingDown
                    className={cn("h-3.5 w-3.5", styles.statIcon)}
                  />
                  <span>
                    {config.hintPenaltyPct === 0
                      ? "Sans pénalité"
                      : `-${config.hintPenaltyPct}% / indice`}
                  </span>
                </li>
              </ul>
            </motion.button>
          );
        })}
      </motion.div>

      {/* Locked notice */}
      {isLocked && (
        <div className="mt-4 flex items-center gap-2">
          <Badge
            variant="outline"
            className="border-amber-200 bg-amber-50 text-amber-700"
          >
            <Lock className="h-3 w-3" />
            Niveau verrouillé — termine la session et réinitialise pour
            changer.
          </Badge>
        </div>
      )}
      </div>{/* closes inner wrapper */}
    </section>
  );
}
