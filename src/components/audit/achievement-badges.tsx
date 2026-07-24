"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Flag,
  Eye,
  Zap,
  Lock,
  Unlock,
  Trophy,
  Brain,
  Timer,
  Lightbulb,
  LockIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { quizQuestions } from "@/lib/audit-data";

// ─── Constants ──────────────────────────────────────────────────────────
const EXPECTED_FINDING_IDS = [1, 2, 3, 4, 6, 7, 8];

const SOD_IDS = [3, 4, 6];
const PAM_IDS = [1, 2];
const OVERRIDE_IDS = [7, 8];

// ─── Badge definitions ─────────────────────────────────────────────────
type BadgeId =
  | "first-flag"
  | "sharp-eye"
  | "sod-hunter"
  | "pam-spotter"
  | "override-detector"
  | "perfect-detection"
  | "quiz-master"
  | "speed-auditor"
  | "zero-hints";

type BadgeThemeColor =
  | "emerald"
  | "amber"
  | "rose"
  | "fuchsia"
  | "teal";

interface BadgeDefinition {
  id: BadgeId;
  icon: React.ComponentType<{ className?: string }>;
  emoji: string;
  title: string;
  description: string;
  theme: BadgeThemeColor;
}

const badgeDefinitions: BadgeDefinition[] = [
  {
    id: "first-flag",
    icon: Flag,
    emoji: "🚩",
    title: "Premier Signalement",
    description: "Tu as signalé ton premier log suspect.",
    theme: "emerald",
  },
  {
    id: "sharp-eye",
    icon: Eye,
    emoji: "👁️",
    title: "Œil Aiguisé",
    description: "3+ anomalies correctes signalées avant la révélation.",
    theme: "teal",
  },
  {
    id: "sod-hunter",
    icon: Zap,
    emoji: "⚡",
    title: "Chasseur SoD",
    description: "Tous les 3 logs liés au conflit SoD signalés (IDs 3, 4, 6).",
    theme: "amber",
  },
  {
    id: "pam-spotter",
    icon: Lock,
    emoji: "🔐",
    title: "Détecteur PAM",
    description: "Les 2 logs d'accès PAM suspect signalés (IDs 1, 2).",
    theme: "rose",
  },
  {
    id: "override-detector",
    icon: Unlock,
    emoji: "🔓",
    title: "Détecteur de Contournement",
    description: "Les 2 logs de contournement signalés (IDs 7, 8).",
    theme: "fuchsia",
  },
  {
    id: "perfect-detection",
    icon: Trophy,
    emoji: "🏆",
    title: "Détection Parfaite",
    description: "Toutes les 7 anomalies signalées, 0 faux positif avant révélation.",
    theme: "emerald",
  },
  {
    id: "quiz-master",
    icon: Brain,
    emoji: "🧠",
    title: "Maître du Quiz",
    description: "Score de 7/7 au quiz d'auto-évaluation.",
    theme: "teal",
  },
  {
    id: "speed-auditor",
    icon: Timer,
    emoji: "⏱️",
    title: "Auditeur Rapide",
    description: "Investigation terminée en moins de 120s en mode chronométré.",
    theme: "teal",
  },
  {
    id: "zero-hints",
    icon: Lightbulb,
    emoji: "💡",
    title: "Sans Indices",
    description: "Investigation terminée sans utiliser aucun indice.",
    theme: "emerald",
  },
];

// ─── Color themes ──────────────────────────────────────────────────────
const themeStyles: Record<
  BadgeThemeColor,
  {
    cardBorder: string;
    cardBg: string;
    iconBg: string;
    iconText: string;
    badgeBg: string;
    badgeText: string;
    badgeBorder: string;
    glowBg: string;
    pulseRing: string;
  }
> = {
  emerald: {
    cardBorder: "border-emerald-300/60",
    cardBg: "bg-emerald-50/30",
    iconBg: "bg-emerald-100",
    iconText: "text-emerald-600",
    badgeBg: "bg-emerald-100",
    badgeText: "text-emerald-700",
    badgeBorder: "border-emerald-200",
    glowBg: "bg-emerald-200/20",
    pulseRing: "ring-emerald-400/30",
  },
  amber: {
    cardBorder: "border-amber-300/60",
    cardBg: "bg-amber-50/30",
    iconBg: "bg-amber-100",
    iconText: "text-amber-600",
    badgeBg: "bg-amber-100",
    badgeText: "text-amber-700",
    badgeBorder: "border-amber-200",
    glowBg: "bg-amber-200/20",
    pulseRing: "ring-amber-400/30",
  },
  rose: {
    cardBorder: "border-rose-300/60",
    cardBg: "bg-rose-50/30",
    iconBg: "bg-rose-100",
    iconText: "text-rose-600",
    badgeBg: "bg-rose-100",
    badgeText: "text-rose-700",
    badgeBorder: "border-rose-200",
    glowBg: "bg-rose-200/20",
    pulseRing: "ring-rose-400/30",
  },
  fuchsia: {
    cardBorder: "border-fuchsia-300/60",
    cardBg: "bg-fuchsia-50/30",
    iconBg: "bg-fuchsia-100",
    iconText: "text-fuchsia-600",
    badgeBg: "bg-fuchsia-100",
    badgeText: "text-fuchsia-700",
    badgeBorder: "border-fuchsia-200",
    glowBg: "bg-fuchsia-200/20",
    pulseRing: "ring-fuchsia-400/30",
  },
  teal: {
    cardBorder: "border-teal-300/60",
    cardBg: "bg-teal-50/30",
    iconBg: "bg-teal-100",
    iconText: "text-teal-600",
    badgeBg: "bg-teal-100",
    badgeText: "text-teal-700",
    badgeBorder: "border-teal-200",
    glowBg: "bg-teal-200/20",
    pulseRing: "ring-teal-400/30",
  },
};

// ─── Props ──────────────────────────────────────────────────────────────
interface AchievementBadgesProps {
  flaggedIds: number[];
  revealed: boolean;
  quizSubmitted: boolean;
  quizAnswers: Record<number, number>;
  hintsUsed: number;
  timedMode: boolean;
  elapsedSeconds: number;
}

// ─── Unlock logic ───────────────────────────────────────────────────────
function computeUnlocks(props: AchievementBadgesProps): Set<BadgeId> {
  const { flaggedIds, revealed, quizSubmitted, quizAnswers, hintsUsed, timedMode, elapsedSeconds } = props;
  const unlocked = new Set<BadgeId>();

  const correctFlags = flaggedIds.filter((id) => EXPECTED_FINDING_IDS.includes(id));
  const falsePositives = flaggedIds.filter((id) => !EXPECTED_FINDING_IDS.includes(id));

  // First Flag — at least one flagged log
  if (flaggedIds.length > 0) {
    unlocked.add("first-flag");
  }

  // Sharp Eye — 3+ correct anomalies flagged
  if (correctFlags.length >= 3) {
    unlocked.add("sharp-eye");
  }

  // SoD Hunter — flagged all 3 SoD IDs
  if (SOD_IDS.every((id) => flaggedIds.includes(id))) {
    unlocked.add("sod-hunter");
  }

  // PAM Spotter — flagged both PAM IDs
  if (PAM_IDS.every((id) => flaggedIds.includes(id))) {
    unlocked.add("pam-spotter");
  }

  // Override Detector — flagged both override IDs
  if (OVERRIDE_IDS.every((id) => flaggedIds.includes(id))) {
    unlocked.add("override-detector");
  }

  // Perfect Detection — all 7 expected flagged + 0 false positives
  if (correctFlags.length === EXPECTED_FINDING_IDS.length && falsePositives.length === 0) {
    unlocked.add("perfect-detection");
  }

  // Quiz Master — all quiz questions correct
  if (quizSubmitted && quizQuestions.every((q) => quizAnswers[q.id] === q.correct)) {
    unlocked.add("quiz-master");
  }

  // Speed Auditor — timed mode, completed under 120s
  if (timedMode && revealed && elapsedSeconds > 0 && elapsedSeconds < 120) {
    unlocked.add("speed-auditor");
  }

  // Zero Hints — no hints used
  if (hintsUsed === 0 && revealed) {
    unlocked.add("zero-hints");
  }

  return unlocked;
}

// ─── Badge Card (locked state) ──────────────────────────────────────────
function LockedBadgeCard({ badge }: { badge: BadgeDefinition }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      exit={{ opacity: 0, y: -10, scale: 0.9 }}
      className={cn(
        "relative overflow-hidden rounded-xl border bg-white p-4 transition-all",
        "border-slate-200/60 bg-slate-50/20 opacity-60 grayscale"
      )}
    >
      {/* ── Card content ── */}
      <div className="relative z-10">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
            <LockIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold text-slate-400">
                {badge.title}
              </p>
              <Badge
                variant="outline"
                className="text-[10px] px-1.5 py-0 border-slate-200 bg-slate-100 text-slate-400"
              >
                Verrouillé
              </Badge>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              {badge.description}
            </p>
          </div>
        </div>
      </div>

      {/* ── Lock overlay ── */}
      <div className="absolute inset-0 flex items-center justify-center bg-slate-100/20 backdrop-blur-[1px]">
        <LockIcon className="h-6 w-6 text-slate-300" />
      </div>
    </motion.div>
  );
}

// ─── Badge Card (unlocked state — with bounce/glow entrance) ───────────
function UnlockedBadgeCard({
  badge,
  index,
}: {
  badge: BadgeDefinition;
  index: number;
}) {
  const theme = themeStyles[badge.theme];
  const Icon = badge.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.88 }}
      animate={{ opacity: 1, y: 0, scale: [0.88, 1.06, 1] }}
      transition={{
        duration: 0.6,
        delay: index * 0.07,
        ease: "easeOut",
      }}
      exit={{ opacity: 0, y: -10, scale: 0.9 }}
      className={cn(
        "relative overflow-hidden rounded-xl border bg-white p-4 transition-all",
        theme.cardBorder,
        theme.cardBg,
        "hover:shadow-md hover:-translate-y-0.5"
      )}
    >
      {/* ── Glow background ── */}
      <motion.div
        className={cn("absolute inset-0 rounded-xl", theme.glowBg)}
        initial={{ opacity: 0.5 }}
        animate={{ opacity: [0.5, 0.2, 0.08] }}
        transition={{ duration: 3, ease: "easeOut" }}
        aria-hidden="true"
      />

      {/* ── Pulse ring on entrance ── */}
      <motion.div
        className={cn("absolute inset-0 rounded-xl ring-4", theme.pulseRing)}
        initial={{ opacity: 0.7 }}
        animate={{ opacity: [0.7, 0.3, 0.1, 0] }}
        transition={{ duration: 3.5, ease: "easeOut" }}
        aria-hidden="true"
      />

      {/* ── Card content ── */}
      <div className="relative z-10">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-lg",
              theme.iconBg,
              theme.iconText
            )}
          >
            <span role="img" aria-label={badge.title}>
              {badge.emoji}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold text-slate-900">
                {badge.title}
              </p>
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px] px-1.5 py-0",
                  theme.badgeBorder,
                  theme.badgeBg,
                  theme.badgeText
                )}
              >
                Débloqué
              </Badge>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {badge.description}
            </p>
          </div>
        </div>

        {/* ── Unlock icon (small, bottom-right) ── */}
        <div className="absolute bottom-1 right-1 opacity-30">
          <Icon className={cn("h-3.5 w-3.5", theme.iconText)} />
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main component ─────────────────────────────────────────────────────
export function AchievementBadges(props: AchievementBadgesProps) {
  const { revealed } = props;

  const currentUnlocks = computeUnlocks(props);
  const unlockedCount = currentUnlocks.size;
  const totalBadges = badgeDefinitions.length;

  // Only visible after reveal
  if (!revealed) return null;

  return (
    <section
      id="achievements"
      className="scroll-mt-20 border-t border-slate-200 bg-slate-50/40"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* ── Section header ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-8 max-w-2xl"
        >
          <Badge className="border-teal-200 bg-teal-100 text-teal-700 hover:bg-teal-200">
            <Trophy className="mr-1 h-3 w-3" />
            Badges d&apos;audit
          </Badge>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            Badges d&apos;accomplissement
          </h2>
          <p className="mt-2 text-slate-600">
            Les badges débloqués témoignent de tes compétences d&apos;auditeur.
            Continue à explorer pour les débloquer tous !
          </p>

          {/* ── Progress summary ── */}
          <div className="mt-4 flex items-center gap-3">
            <div className="h-2 flex-1 rounded-full bg-slate-200 overflow-hidden">
              <motion.div
                className={cn("h-full rounded-full", unlockedCount > 0 ? "bg-emerald-500" : "bg-slate-200")}
                initial={{ width: 0 }}
                animate={{ width: `${(unlockedCount / totalBadges) * 100}%` }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />
            </div>
            <span className="text-sm font-semibold tabular-nums text-slate-700">
              {unlockedCount}/{totalBadges}
            </span>
          </div>
        </motion.div>

        {/* ── Badges grid ── */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {badgeDefinitions.map((badge, index) => {
              const isUnlocked = currentUnlocks.has(badge.id);

              // Key changes when unlock status changes → triggers mount/unmount animations
              const key = `${badge.id}-${isUnlocked ? "u" : "l"}`;

              return isUnlocked
                ? (
                    <UnlockedBadgeCard
                      key={key}
                      badge={badge}
                      index={index}
                    />
                  )
                : (
                    <LockedBadgeCard
                      key={key}
                      badge={badge}
                    />
                  );
            })}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
