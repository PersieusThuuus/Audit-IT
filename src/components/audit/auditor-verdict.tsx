"use client";

import {
  Award,
  Trophy,
  AlertCircle,
  AlertTriangle,
  Crosshair,
  Brain,
  Settings,
  Lightbulb,
  RotateCcw,
  Clock,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// ─── Props ────────────────────────────────────────────────────────────────
export interface AuditorVerdictProps {
  revealed: boolean;
  quizSubmitted: boolean;
  correctFlags: number;
  totalFindings: number;
  falsePositives: number;
  missed: number;
  accuracy: number; // 0–100 (already hint-penalty adjusted + capped)
  hintPenalty: number;
  hintsUsed: number;
  timedMode: boolean;
  elapsedSeconds: number;
  quizCorrectCount: number;
  quizTotal: number;
  onReset: () => void;
}

// ─── Grade themes ─────────────────────────────────────────────────────────
type GradeLetter = "A" | "B" | "C" | "D";

interface GradeTheme {
  letter: GradeLetter;
  label: string;        // e.g. "Excellent"
  verdict: string;      // e.g. "Œil d'aigle"
  icon: React.ComponentType<{ className?: string }>;
  // Tailwind color classes (NO indigo, NO blue)
  topStrip: string;     // h-2 accent strip
  ringStroke: string;   // SVG stroke (via className on stroke-current text-*)
  ringSoft: string;     // outer ring bg
  sealBg: string;       // inner seal bg gradient
  sealText: string;     // letter grade text color
  sealBorder: string;   // inner seal border
  glow: string;         // radial glow behind seal
  iconBg: string;       // takeaway icon bg
  iconText: string;     // takeaway icon text
  borderColor: string;  // card border accent
  columnIconBg: string;
  columnIconText: string;
  progressFill: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
}

const gradeThemes: Record<GradeLetter, GradeTheme> = {
  A: {
    letter: "A",
    label: "Excellent",
    verdict: "Œil d'aigle",
    icon: Trophy,
    topStrip: "bg-emerald-500",
    ringStroke: "text-emerald-500",
    ringSoft: "bg-emerald-100",
    sealBg: "from-emerald-50 to-emerald-100",
    sealText: "text-emerald-700",
    sealBorder: "border-emerald-300",
    glow: "bg-emerald-200/40",
    iconBg: "bg-emerald-100",
    iconText: "text-emerald-700",
    borderColor: "border-emerald-200",
    columnIconBg: "bg-emerald-100",
    columnIconText: "text-emerald-700",
    progressFill: "bg-emerald-500",
    badgeBg: "bg-emerald-100",
    badgeText: "text-emerald-700",
    badgeBorder: "border-emerald-200",
  },
  B: {
    letter: "B",
    label: "Solide",
    verdict: "Bon reflexe d'audit",
    icon: Award,
    topStrip: "bg-teal-500",
    ringStroke: "text-teal-500",
    ringSoft: "bg-teal-100",
    sealBg: "from-teal-50 to-teal-100",
    sealText: "text-teal-700",
    sealBorder: "border-teal-300",
    glow: "bg-teal-200/40",
    iconBg: "bg-teal-100",
    iconText: "text-teal-700",
    borderColor: "border-teal-200",
    columnIconBg: "bg-teal-100",
    columnIconText: "text-teal-700",
    progressFill: "bg-teal-500",
    badgeBg: "bg-teal-100",
    badgeText: "text-teal-700",
    badgeBorder: "border-teal-200",
  },
  C: {
    letter: "C",
    label: "À renforcer",
    verdict: "Bases à consolider",
    icon: AlertCircle,
    topStrip: "bg-amber-500",
    ringStroke: "text-amber-500",
    ringSoft: "bg-amber-100",
    sealBg: "from-amber-50 to-amber-100",
    sealText: "text-amber-700",
    sealBorder: "border-amber-300",
    glow: "bg-amber-200/40",
    iconBg: "bg-amber-100",
    iconText: "text-amber-700",
    borderColor: "border-amber-200",
    columnIconBg: "bg-amber-100",
    columnIconText: "text-amber-700",
    progressFill: "bg-amber-500",
    badgeBg: "bg-amber-100",
    badgeText: "text-amber-700",
    badgeBorder: "border-amber-200",
  },
  D: {
    letter: "D",
    label: "Insuffisant",
    verdict: "Revoir les fondamentaux",
    icon: AlertTriangle,
    topStrip: "bg-rose-500",
    ringStroke: "text-rose-500",
    ringSoft: "bg-rose-100",
    sealBg: "from-rose-50 to-rose-100",
    sealText: "text-rose-700",
    sealBorder: "border-rose-300",
    glow: "bg-rose-200/40",
    iconBg: "bg-rose-100",
    iconText: "text-rose-700",
    borderColor: "border-rose-200",
    columnIconBg: "bg-rose-100",
    columnIconText: "text-rose-700",
    progressFill: "bg-rose-500",
    badgeBg: "bg-rose-100",
    badgeText: "text-rose-700",
    badgeBorder: "border-rose-200",
  },
};

// ─── Helpers ──────────────────────────────────────────────────────────────
function formatTime(s: number): string {
  const safe = Math.max(0, Math.floor(s));
  const m = Math.floor(safe / 60);
  const sec = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

function computeGrade(composite: number): GradeLetter {
  if (composite >= 90) return "A";
  if (composite >= 75) return "B";
  if (composite >= 60) return "C";
  return "D";
}

// ─── Grade seal (notary-stamp style) ──────────────────────────────────────
function GradeSeal({
  theme,
  composite,
}: {
  theme: GradeTheme;
  composite: number;
}) {
  return (
    <div
      className="verdict-anim-stamp relative mx-auto flex h-56 w-56 items-center justify-center sm:h-64 sm:w-64"
      role="img"
      aria-label={`Note ${theme.letter} — ${theme.label} : score global de ${composite} sur 100.`}
    >
      {/* Radial glow */}
      <div
        className={cn(
          "absolute inset-0 rounded-full blur-2xl",
          theme.glow,
        )}
        aria-hidden="true"
      />

      {/* SVG seal */}
      <svg
        viewBox="0 0 200 200"
        className={cn("absolute inset-0 h-full w-full", theme.ringStroke)}
        aria-hidden="true"
      >
        {/* Outer dashed ring (notary stamp feel) */}
        <circle
          cx="100"
          cy="100"
          r="94"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="4 6"
          opacity="0.55"
        />
        {/* Mid solid ring with gradient stroke color */}
        <circle
          cx="100"
          cy="100"
          r="80"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          opacity="0.85"
        />
        {/* Inner concentric ring */}
        <circle
          cx="100"
          cy="100"
          r="68"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="2 4"
          opacity="0.6"
        />
        {/* Small decorative ticks (8-point) */}
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i / 12) * Math.PI * 2;
          const r1 = 56;
          const r2 = 62;
          const x1 = 100 + Math.cos(angle) * r1;
          const y1 = 100 + Math.sin(angle) * r1;
          const x2 = 100 + Math.cos(angle) * r2;
          const y2 = 100 + Math.sin(angle) * r2;
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              strokeWidth="2"
              opacity="0.55"
            />
          );
        })}
      </svg>

      {/* Inner solid circle (the "diploma" face) */}
      <div
        className={cn(
          "relative flex h-44 w-44 flex-col items-center justify-center rounded-full border-2 bg-gradient-to-br shadow-inner sm:h-52 sm:w-52",
          theme.sealBg,
          theme.sealBorder,
        )}
      >
        <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-500">
          Verdict
        </span>
        <span
          className={cn(
            "text-7xl font-black leading-none sm:text-8xl",
            theme.sealText,
          )}
        >
          {theme.letter}
        </span>
        <span className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
          {theme.label}
        </span>
      </div>
    </div>
  );
}

// ─── Score column ─────────────────────────────────────────────────────────
interface ScoreColumnProps {
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  iconText: string;
  title: string;
  bigValue: string;
  bigSub?: string;
  progressPct: number;
  progressFill: string;
  footerLines: string[];
}

function ScoreColumn({
  icon: Icon,
  iconBg,
  iconText,
  title,
  bigValue,
  bigSub,
  progressPct,
  progressFill,
  footerLines,
}: ScoreColumnProps) {
  const safePct = Math.max(0, Math.min(100, progressPct));
  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
            iconBg,
            iconText,
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
        <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
          {title}
        </h3>
      </div>

      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-4xl font-black tabular-nums text-slate-900">
          {bigValue}
        </span>
        {bigSub ? (
          <span className="text-sm font-medium text-slate-500">{bigSub}</span>
        ) : null}
      </div>

      <div className="mt-3">
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className={cn("verdict-anim-progress h-full rounded-full", progressFill)}
            style={{ width: `${safePct}%` }}
          />
        </div>
        <p className="mt-1.5 text-right text-xs font-semibold tabular-nums text-slate-500">
          {Math.round(safePct)}%
        </p>
      </div>

      <ul className="mt-3 space-y-1">
        {footerLines.map((line, i) => (
          <li
            key={i}
            className="text-xs leading-relaxed text-slate-600"
          >
            {line}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─── Pedagogical takeaway card ────────────────────────────────────────────
interface TakeawayProps {
  theme: GradeTheme;
  text: string;
  delay: number;
}

function TakeawayCard({ theme, text, delay }: TakeawayProps) {
  const animClass = delay <= 0.1 ? "verdict-anim-takeaway-1" : delay <= 0.2 ? "verdict-anim-takeaway-2" : "verdict-anim-takeaway-3";
  return (
    <div
      className={cn(
        animClass,
        "relative flex gap-3 rounded-2xl border bg-white p-4 shadow-sm",
        theme.borderColor,
      )}
      style={{ borderLeftWidth: "4px" }}
    >
      <div
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
          theme.iconBg,
          theme.iconText,
        )}
      >
        <Lightbulb className="h-5 w-5" />
      </div>
      <p className="text-sm leading-relaxed text-slate-700">{text}</p>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────
export function AuditorVerdict({
  revealed,
  quizSubmitted,
  correctFlags,
  totalFindings,
  falsePositives,
  missed,
  accuracy,
  hintPenalty,
  hintsUsed,
  timedMode,
  elapsedSeconds,
  quizCorrectCount,
  quizTotal,
  onReset,
}: AuditorVerdictProps) {
  // Visibility rule — end-of-mission verdict only
  if (!revealed || !quizSubmitted) return null;

  // ── Score computation ──
  const detectionScore = Math.max(0, Math.min(100, accuracy));
  const safeQuizTotal = quizTotal > 0 ? quizTotal : 1;
  const quizScore = Math.round((quizCorrectCount / safeQuizTotal) * 100);
  const compositeScore = Math.round(detectionScore * 0.6 + quizScore * 0.4);
  const gradeLetter = computeGrade(compositeScore);
  const theme = gradeThemes[gradeLetter];

  // Speed bonus mention (not applied to keep scoring fair)
  const speedBonusEligible =
    timedMode && elapsedSeconds > 0 && elapsedSeconds < 120;

  // ── Takeaways (personalized) ──
  const takeaways: string[] = [];

  // Card 1 — detection accuracy
  if (detectionScore >= 85) {
    takeaways.push(
      "Tu as su identifier les anomalies clés. Continue à challenger chaque log inhabituel — c'est exactement la posture d'un auditeur expérimenté.",
    );
  } else if (detectionScore >= 60) {
    takeaways.push(
      "Bonne détection globale. Pour progresser, observe mieux les horaires hors ouvrées et les adresses IP inhabituelles : ce sont souvent les premiers signaux d'alerte.",
    );
  } else {
    takeaways.push(
      "Revois les signaux d'alerte : connexions hors heures ouvrées, IPs inhabituelles, conflits de tâches (SoD) et contournements de contrôle. Chaque log raconte une histoire.",
    );
  }

  // Card 2 — quiz score
  if (quizScore >= 85) {
    takeaways.push(
      "Tes fondamentaux SoD / PAM / SOX sont solides. Tu peux maintenant aborder des cas plus complexes (journal d'accès, logs SIEM, revues de comptes privilégiés).",
    );
  } else {
    takeaways.push(
      "Consolide tes connaissances sur les référentiels SOX / COSO : distingue bien les composants COSO (environnement de contrôle, évaluation des risques, activités de contrôle, information/communication, pilotage) et les sections SOX 302 / 404.",
    );
  }

  // Card 3 — hints usage (conditional)
  if (hintsUsed === 0) {
    takeaways.push(
      "Bravo, tu n'as pas utilisé d'indices — autonomie remarquable. Ce réflexe d'investigation sans aide est précieux en milieu professionnel.",
    );
  } else if (hintsUsed >= 2) {
    takeaways.push(
      "N'hésite pas à refaire l'exercice sans indices pour ancrer tes réflexes de détection. L'autonomie d'investigation se construit par la répétition.",
    );
  }

  // ── Column data ──
  const detectionColumn: ScoreColumnProps = {
    icon: Crosshair,
    iconBg: theme.columnIconBg,
    iconText: theme.columnIconText,
    title: "Détection d'anomalies",
    bigValue: `${correctFlags}/${totalFindings}`,
    bigSub: "anomalies",
    progressPct: detectionScore,
    progressFill: theme.progressFill,
    footerLines: [
      `Précision : ${Math.round(detectionScore)}%`,
      `${falsePositives} faux positif${falsePositives > 1 ? "s" : ""}, ${missed} manquée${missed > 1 ? "s" : ""}`,
      hintPenalty > 0
        ? `Pénalité indices : -${hintPenalty}%`
        : "Aucune pénalité d'indice",
    ],
  };

  const quizColumn: ScoreColumnProps = {
    icon: Brain,
    iconBg: theme.columnIconBg,
    iconText: theme.columnIconText,
    title: "Quiz pédagogique",
    bigValue: `${quizCorrectCount}/${quizTotal}`,
    bigSub: "bonnes réponses",
    progressPct: quizScore,
    progressFill: theme.progressFill,
    footerLines: [
      `Score : ${quizScore}%`,
      quizScore >= 85
        ? "Fondamentaux maîtrisés."
        : "Quelques notions à revoir.",
    ],
  };

  const conditionsColumn: ScoreColumnProps = {
    icon: Settings,
    iconBg: theme.columnIconBg,
    iconText: theme.columnIconText,
    title: "Conditions d'audit",
    bigValue: `${hintsUsed}`,
    bigSub: "indice" + (hintsUsed > 1 ? "s" : ""),
    progressPct: hintsUsed === 0 ? 100 : Math.max(0, 100 - hintsUsed * 25),
    progressFill: theme.progressFill,
    footerLines: [
      hintsUsed === 0
        ? "0 indice utilisé — idéal."
        : `${hintsUsed} indice${hintsUsed > 1 ? "s" : ""} utilisé${hintsUsed > 1 ? "s" : ""}.`,
      timedMode
        ? `Mode chronométré : ${formatTime(elapsedSeconds)}`
        : "Mode chronométré : inactif.",
      speedBonusEligible
        ? "Bonus rapidité possible (< 2 min)."
        : timedMode
          ? "Bonus rapidité non atteint."
          : "Active le chrono pour viser un bonus rapidité.",
    ],
  };

  return (
    <section
      id="verdict"
      aria-labelledby="verdict-title"
      className="relative scroll-mt-20 overflow-hidden border-t border-slate-200 bg-gradient-to-b from-slate-50 via-white to-slate-50"
    >
      {/* Subtle radial accent */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(60% 50% at 50% 0%, rgba(15,23,42,0.04) 0%, rgba(255,255,255,0) 70%)",
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-5xl px-4 py-16">
        {/* ── Card ── */}
        <div
          className="verdict-anim-card overflow-hidden rounded-3xl border-2 border-slate-200 bg-white shadow-2xl"
        >
          {/* Top accent strip */}
          <div className={cn("h-2 w-full", theme.topStrip)} aria-hidden="true" />

          {/* ── Header ── */}
          <div className="px-6 pt-10 text-center sm:px-10">
            <Badge
              className={cn(
                "uppercase tracking-wider",
                theme.badgeBorder,
                theme.badgeBg,
                theme.badgeText,
              )}
            >
              Verdict de l'auditeur
            </Badge>
            <h2
              id="verdict-title"
              className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
            >
              Ton verdict d&apos;audit
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Évaluation globale de ta performance d&apos;investigation.
            </p>
          </div>

          {/* ── Hero grade block ── */}
          <div className="px-6 py-10 sm:px-10">
            <GradeSeal theme={theme} composite={compositeScore} />

            <div className="verdict-anim-text mt-6 text-center">
              <p className="text-2xl font-bold text-slate-900 sm:text-3xl">
                {theme.verdict}
              </p>
              <p className="mt-2 text-sm text-slate-600 sm:text-base">
                Score global :{" "}
                <span className="font-bold tabular-nums text-slate-900">
                  {compositeScore}/100
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Détection {Math.round(detectionScore)}% (poids 60%) · Quiz{" "}
                {quizScore}% (poids 40%)
              </p>
            </div>
          </div>

          {/* ── Score breakdown ── */}
          <div className="border-t border-slate-100 bg-slate-50/50 px-6 py-8 sm:px-10">
            <h3 className="mb-5 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
              Détail du score
            </h3>
            <div className="grid gap-4 sm:gap-5 md:grid-cols-3">
              <div className="verdict-anim-col-1">
                <ScoreColumn {...detectionColumn} />
              </div>
              <div className="verdict-anim-col-2">
                <ScoreColumn {...quizColumn} />
              </div>
              <div className="verdict-anim-col-3">
                <ScoreColumn {...conditionsColumn} />
              </div>
            </div>

            {/* Hint-penalty transparency note */}
            {hintPenalty > 0 && (
              <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-500">
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                Précision de détection ajustée de -{hintPenalty}% (indices
                utilisés). Sans indice, ta précision brute serait de{" "}
                {Math.min(100, detectionScore + hintPenalty)}%.
              </p>
            )}
          </div>

          {/* ── Pedagogical takeaways ── */}
          <div className="px-6 py-8 sm:px-10">
            <h3 className="mb-5 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
              Points pédagogiques à retenir
            </h3>
            <div className="grid gap-3 sm:gap-4">
              {takeaways.map((text, i) => (
                <TakeawayCard
                  key={i}
                  theme={theme}
                  text={text}
                  delay={0.1 * (i + 1)}
                />
              ))}
            </div>
          </div>

          {/* ── CTA footer ── */}
          <div className="border-t border-slate-100 bg-slate-50/70 px-6 py-7 sm:px-10">
            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left">
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Refaire l&apos;exercice
                  </p>
                  <p className="text-xs text-slate-500">
                    Recommence pour ancrer tes réflexes, tester un autre niveau
                    de difficulté, ou viser un meilleur verdict.
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="lg"
                onClick={onReset}
                className="shrink-0 border-slate-300 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Réinitialiser la session
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
