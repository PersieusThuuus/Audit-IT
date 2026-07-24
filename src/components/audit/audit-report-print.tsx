"use client";

// ============================================================================
//  AuditReportPrint — Polished printable audit memo (TechFinance Corp)
//  Appears AFTER `revealed === true && quizSubmitted === true`.
//  Designed to look like a real audit memo the student can print (Ctrl+P).
// ============================================================================

import { motion } from "framer-motion";
import {
  Printer,
  Target,
  AlertTriangle,
  XCircle,
  Clock,
  Gauge,
  Lightbulb,
  Users,
  Shield,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  FileSignature,
  Award,
  Building2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { constats, type Constat } from "@/lib/audit-data";

// ─── Props ─────────────────────────────────────────────────────────────────
export interface AuditReportPrintProps {
  revealed: boolean;
  quizSubmitted: boolean;
  flaggedIds: number[];
  correctFlags: number;
  falsePositives: number;
  missed: number;
  accuracy: number;
  hintPenalty: number;
  hintsUsed: number;
  timedMode: boolean;
  elapsedSeconds: number;
  quizCorrectCount: number;
  quizTotal: number;
  difficultyMode: "junior" | "senior" | "manager" | null;
}

// ─── Constants ─────────────────────────────────────────────────────────────
const TOTAL_EXPECTED = 7;
const REPORT_REF = "AUD-2023-10-15-TFC";

// Map each constat to a problem-group code (P1/P2/P3) and color theme.
// P1 = SoD (amber), P2 = PAM (rose), P3 = SOX/COSO link (fuchsia).
const PROBLEM_THEMES: Record<
  number, // constat.id (1, 2, 3)
  {
    code: "P1" | "P2" | "P3";
    label: string;
    border: string;
    badge: string;
    iconBg: string;
    iconText: string;
    accent: string;
    title: string;
  }
> = {
  1: {
    code: "P1",
    label: "Séparation des tâches",
    border: "border-amber-300",
    badge: "bg-amber-100 text-amber-800 border-amber-300",
    iconBg: "bg-amber-100",
    iconText: "text-amber-700",
    accent: "bg-amber-500",
    title: "text-amber-900",
  },
  2: {
    code: "P2",
    label: "Accès privilégiés",
    border: "border-rose-300",
    badge: "bg-rose-100 text-rose-800 border-rose-300",
    iconBg: "bg-rose-100",
    iconText: "text-rose-700",
    accent: "bg-rose-500",
    title: "text-rose-900",
  },
  3: {
    code: "P3",
    label: "Référentiel SOX / COSO",
    border: "border-fuchsia-300",
    badge: "bg-fuchsia-100 text-fuchsia-800 border-fuchsia-300",
    iconBg: "bg-fuchsia-100",
    iconText: "text-fuchsia-700",
    accent: "bg-fuchsia-500",
    title: "text-fuchsia-900",
  },
};

const SEVERITY_LABEL: Record<Constat["severity"], string> = {
  critical: "Critique",
  warning: "Significatif",
  info: "Mineur",
};

const SEVERITY_BADGE: Record<Constat["severity"], string> = {
  critical: "bg-rose-100 text-rose-700 border-rose-200",
  warning: "bg-amber-100 text-amber-700 border-amber-200",
  info: "bg-slate-100 text-slate-600 border-slate-200",
};

const DIFFICULTY_LABEL: Record<
  "junior" | "senior" | "manager",
  string
> = {
  junior: "Junior",
  senior: "Senior",
  manager: "Manager",
};

const CONSTAT_ICON: Record<string, typeof Users> = {
  users: Users,
  shield: Shield,
  book: BookOpen,
};

// ─── Helpers ───────────────────────────────────────────────────────────────
function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
    2,
    "0",
  )}`;
}

function formatFrenchDate(date: Date): string {
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function getQuizMention(ratio: number): {
  label: string;
  badgeClass: string;
} {
  if (ratio >= 1) {
    return {
      label: "Maître du quiz",
      badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-300",
    };
  }
  if (ratio >= 0.7) {
    return {
      label: "Bien maîtrisé",
      badgeClass: "bg-amber-100 text-amber-800 border-amber-300",
    };
  }
  return {
    label: "À consolider",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-300",
  };
}

// ─── Sub-component: metadata row ───────────────────────────────────────────
function MetaRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-3 py-1.5 border-b border-slate-100 last:border-b-0">
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 sm:w-56 shrink-0">
        {label}
      </dt>
      <dd className="text-sm text-slate-800 font-medium">{value}</dd>
    </div>
  );
}

// ─── Sub-component: section heading ────────────────────────────────────────
function SectionTitle({
  index,
  title,
}: {
  index: string;
  title: string;
}) {
  return (
    <div className="flex items-center gap-3 mb-3">
      <span className="font-serif text-sm font-bold text-slate-400 tabular-nums">
        {index}
      </span>
      <h2 className="font-serif text-lg font-bold uppercase tracking-wide text-slate-800">
        {title}
      </h2>
      <div className="flex-1 h-px bg-gradient-to-r from-slate-200 to-transparent" />
    </div>
  );
}

// ─── Sub-component: stat card ──────────────────────────────────────────────
function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  theme,
}: {
  icon: typeof Target;
  label: string;
  value: string;
  hint?: string;
  theme: "emerald" | "rose" | "slate";
}) {
  const themeMap = {
    emerald: {
      iconBg: "bg-emerald-100",
      iconText: "text-emerald-700",
      ring: "ring-emerald-100",
    },
    rose: {
      iconBg: "bg-rose-100",
      iconText: "text-rose-700",
      ring: "ring-rose-100",
    },
    slate: {
      iconBg: "bg-slate-100",
      iconText: "text-slate-700",
      ring: "ring-slate-100",
    },
  } as const;
  const t = themeMap[theme];
  return (
    <div
      className={cn(
        "rounded-xl border border-slate-200 bg-white p-4 ring-1",
        t.ring,
      )}
    >
      <div className="flex items-center gap-2 mb-2">
        <span
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-lg",
            t.iconBg,
          )}
        >
          <Icon className={cn("h-4 w-4", t.iconText)} aria-hidden="true" />
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </span>
      </div>
      <div className="text-2xl font-bold tabular-nums text-slate-900">
        {value}
      </div>
      {hint ? (
        <div className="mt-1 text-xs text-slate-500">{hint}</div>
      ) : null}
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────
export function AuditReportPrint({
  revealed,
  quizSubmitted,
  flaggedIds,
  correctFlags,
  falsePositives,
  missed,
  accuracy,
  hintPenalty,
  hintsUsed,
  timedMode,
  elapsedSeconds,
  quizCorrectCount,
  quizTotal,
  difficultyMode,
}: AuditReportPrintProps) {
  if (!revealed || !quizSubmitted) {
    return null;
  }

  const today = formatFrenchDate(new Date());
  const quizRatio = quizTotal > 0 ? quizCorrectCount / quizTotal : 0;
  const mention = getQuizMention(quizRatio);
  const accuracyRounded = Math.round(accuracy);

  return (
    <motion.section
      aria-labelledby="audit-report-heading"
      aria-label="Rapport d'audit imprimable"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="relative w-full"
    >
      {/* "Imprimer ce rapport" button — hidden when printing (no-print + button selector) */}
      <div className="no-print mb-4 flex justify-end">
        <Button
          type="button"
          onClick={() => {
            if (typeof window !== "undefined") {
              window.print();
            }
          }}
          className="bg-slate-800 text-white hover:bg-slate-700"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          Imprimer ce rapport
        </Button>
      </div>

      {/* Paper document */}
      <div className="relative mx-auto max-w-4xl overflow-hidden rounded-lg border-2 border-slate-200 bg-white p-8 shadow-xl sm:p-10">
        {/* Watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <span className="select-none rotate-[30deg] text-[120px] font-black uppercase tracking-tight text-slate-100/70 sm:text-[160px]">
            AUDIT REPORT
          </span>
        </div>

        {/* Content layer (above watermark) */}
        <div className="relative z-10">
          {/* ─── 1. Header / Letterhead ─────────────────────────────────── */}
          <header className="mb-8 border-b-2 border-slate-800 pb-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-md bg-slate-900 text-white">
                  <Building2 className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                    Cabinet d&apos;audit interne
                  </p>
                  <h1
                    id="audit-report-heading"
                    className="font-serif text-2xl font-bold uppercase tracking-wide text-slate-900 sm:text-3xl"
                  >
                    Rapport d&apos;audit — TechFinance Corp
                  </h1>
                  <p className="mt-1 text-xs uppercase tracking-wider text-slate-500">
                    Mission ITGC / SoD / PAM · Études d&apos;audit financier
                  </p>
                </div>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Référence
                </p>
                <p className="font-mono text-sm font-semibold text-slate-800">
                  {REPORT_REF}
                </p>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Date du rapport
                </p>
                <p className="text-sm font-medium text-slate-800">{today}</p>
              </div>
            </div>

            {/* Memo-style metadata table */}
            <dl className="mt-6 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
              <div>
                <MetaRow label="Entité auditée" value="TechFinance Corp" />
                <MetaRow label="Périmètre" value="ERP financier" />
                <MetaRow
                  label="Période testée"
                  value="15 octobre 2023"
                />
                <MetaRow
                  label="Mission"
                  value="ITGC / SoD / PAM"
                />
              </div>
              <div>
                <MetaRow label="Auditeur junior" value="[Étudiant]" />
                <MetaRow label="Superviseur" value="[Auditeur senior]" />
                <MetaRow
                  label="Niveau de difficulté"
                  value={
                    difficultyMode
                      ? DIFFICULTY_LABEL[difficultyMode]
                      : "Aucun"
                  }
                />
                <MetaRow
                  label="Logs examinés"
                  value={`${flaggedIds.length} ligne(s) signalée(s)`}
                />
              </div>
            </dl>
          </header>

          {/* ─── 2. Synthèse exécutive ──────────────────────────────────── */}
          <section className="mb-8">
            <SectionTitle index="2." title="Synthèse exécutive" />
            <p className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 text-sm leading-relaxed text-slate-700">
              L&apos;auditeur junior a identifié{" "}
              <strong className="font-semibold text-slate-900">
                {correctFlags}
              </strong>{" "}
              anomalies sur{" "}
              <strong className="font-semibold text-slate-900">
                {TOTAL_EXPECTED}
              </strong>{" "}
              attendues, avec{" "}
              <strong className="font-semibold text-slate-900">
                {falsePositives}
              </strong>{" "}
              faux positifs. Précision finale :{" "}
              <strong
                className={cn(
                  "font-semibold",
                  accuracyRounded >= 70
                    ? "text-emerald-700"
                    : accuracyRounded >= 40
                      ? "text-amber-700"
                      : "text-rose-700",
                )}
              >
                {accuracyRounded}%
              </strong>
              {hintPenalty > 0 ? (
                <>
                  {" "}
                  (pénalité d&apos;indices appliquée :{" "}
                  <span className="text-amber-700">-{hintPenalty}%</span>).
                </>
              ) : (
                "."
              )}
            </p>
          </section>

          {/* ─── 3. Métriques de détection ─────────────────────────────── */}
          <section className="mb-8">
            <SectionTitle index="3." title="Métriques de détection" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <StatCard
                icon={Target}
                label="Anomalies détectées"
                value={`${correctFlags}/${TOTAL_EXPECTED}`}
                hint="Anomalies correctement identifiées"
                theme="emerald"
              />
              <StatCard
                icon={AlertTriangle}
                label="Faux positifs"
                value={String(falsePositives)}
                hint="Lignes signalées à tort"
                theme="rose"
              />
              <StatCard
                icon={XCircle}
                label="Anomalies manquées"
                value={String(missed)}
                hint="Anomalies non détectées"
                theme="slate"
              />
            </div>
          </section>

          {/* ─── 4. Conditions d'audit ─────────────────────────────────── */}
          <section className="mb-8">
            <SectionTitle index="4." title="Conditions d&apos;audit" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <StatCard
                icon={Clock}
                label="Mode chronométré"
                value={timedMode ? "Oui" : "Non"}
                hint={
                  timedMode
                    ? `Temps écoulé : ${formatDuration(elapsedSeconds)}`
                    : "Sans limite de temps"
                }
                theme="slate"
              />
              <StatCard
                icon={Gauge}
                label="Niveau choisi"
                value={difficultyMode ? DIFFICULTY_LABEL[difficultyMode] : "Aucun"}
                hint={
                  difficultyMode
                    ? "Difficulté sélectionnée par l'étudiant"
                    : "Aucun niveau sélectionné"
                }
                theme="slate"
              />
              <StatCard
                icon={Lightbulb}
                label="Indices utilisés"
                value={String(hintsUsed)}
                hint={
                  hintPenalty > 0
                    ? `Pénalité : -${hintPenalty}% précision`
                    : "Aucune pénalité"
                }
                theme={hintPenalty > 0 ? "rose" : "slate"}
              />
            </div>
          </section>

          {/* ─── 5. Constats d'audit ───────────────────────────────────── */}
          <section className="mb-8">
            <SectionTitle index="5." title="Constats d&apos;audit" />
            <ul className="space-y-3">
              {constats.map((constat) => {
                const theme = PROBLEM_THEMES[constat.id];
                const Icon = CONSTAT_ICON[constat.icon] ?? Users;
                return (
                  <li
                    key={constat.id}
                    className={cn(
                      "rounded-lg border bg-white p-4 shadow-sm",
                      theme.border,
                    )}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                      <span
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-md",
                          theme.iconBg,
                        )}
                      >
                        <Icon
                          className={cn("h-5 w-5", theme.iconText)}
                          aria-hidden="true"
                        />
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant="outline"
                            className={cn("font-mono", theme.badge)}
                          >
                            {theme.code}
                          </Badge>
                          <Badge
                            variant="outline"
                            className={SEVERITY_BADGE[constat.severity]}
                          >
                            {SEVERITY_LABEL[constat.severity]}
                          </Badge>
                          <h3
                            className={cn(
                              "font-serif text-base font-bold",
                              theme.title,
                            )}
                          >
                            {constat.title}
                          </h3>
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                          {constat.summary}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                          <span>
                            Cadre :{" "}
                            <span className="font-medium text-slate-700">
                              {constat.framework}
                            </span>
                          </span>
                          <span>
                            Logs concernés :{" "}
                            <span className="font-mono font-medium text-slate-700">
                              #{constat.logIds.join(", #")}
                            </span>
                          </span>
                          {constat.fraudType ? (
                            <span className="italic">
                              Typologie ACFE : {constat.fraudType}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* ─── 6. Référentiel de contrôle ────────────────────────────── */}
          <section className="mb-8">
            <SectionTitle index="6." title="Référentiel de contrôle" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* SOX 302 */}
              <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
                <div className="flex items-center gap-2 mb-1">
                  <CheckCircle2
                    className="h-4 w-4 text-emerald-600"
                    aria-hidden="true"
                  />
                  <h3 className="font-serif text-sm font-bold uppercase tracking-wide text-slate-800">
                    SOX 302
                  </h3>
                </div>
                <p className="text-sm text-slate-700">
                  Certification de la direction sur la fiabilité des états
                  financiers.
                </p>
              </div>
              {/* SOX 404 */}
              <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
                <div className="flex items-center gap-2 mb-1">
                  <CheckCircle2
                    className="h-4 w-4 text-emerald-600"
                    aria-hidden="true"
                  />
                  <h3 className="font-serif text-sm font-bold uppercase tracking-wide text-slate-800">
                    SOX 404
                  </h3>
                </div>
                <p className="text-sm text-slate-700">
                  Évaluation et certification des contrôles internes sur le
                  reporting financier (ICFR).
                </p>
              </div>
            </div>

            {/* COSO 5 composants */}
            <div className="mt-3 rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2 mb-3">
                <BookOpen
                  className="h-4 w-4 text-fuchsia-600"
                  aria-hidden="true"
                />
                <h3 className="font-serif text-sm font-bold uppercase tracking-wide text-slate-800">
                  COSO — 5 composantes
                </h3>
              </div>
              <ul className="grid grid-cols-1 gap-2 text-sm text-slate-700 sm:grid-cols-2">
                {[
                  "Contrôle opérationnel",
                  "Évaluation des risques",
                  "Activités de contrôle",
                  "Information & communication",
                  "Pilotage (monitoring)",
                ].map((component) => (
                  <li
                    key={component}
                    className="flex items-center gap-2 rounded-md border border-slate-100 bg-slate-50/40 px-3 py-1.5"
                  >
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0 text-fuchsia-600"
                      aria-hidden="true"
                    />
                    <span>{component}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* ─── 7. Auto-évaluation ────────────────────────────────────── */}
          <section className="mb-8">
            <SectionTitle index="7." title="Auto-évaluation" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-2 mb-2">
                  <GraduationCap
                    className="h-4 w-4 text-emerald-600"
                    aria-hidden="true"
                  />
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Score quiz
                  </span>
                </div>
                <div className="text-2xl font-bold tabular-nums text-slate-900">
                  {quizCorrectCount}/{quizTotal}
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Questions de compréhension pédagogique
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Award
                    className="h-4 w-4 text-emerald-600"
                    aria-hidden="true"
                  />
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Mention
                  </span>
                </div>
                <Badge
                  variant="outline"
                  className={cn("px-3 py-1 text-sm", mention.badgeClass)}
                >
                  {mention.label}
                </Badge>
                <p className="mt-2 text-xs text-slate-500">
                  {quizRatio >= 1
                    ? "Toutes les réponses sont correctes."
                    : quizRatio >= 0.7
                      ? "Connaissances solides, quelques points à revoir."
                      : "Notions à approfondir — revoir le référentiel COSO/SOX."}
                </p>
              </div>
            </div>
          </section>

          {/* ─── 8. Signature block ────────────────────────────────────── */}
          <section className="mb-2">
            <SectionTitle index="8." title="Signatures" />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <FileSignature className="h-4 w-4" aria-hidden="true" />
                  L&apos;auditeur junior
                </div>
                <div className="mt-8 border-t border-slate-400 pt-1 text-xs text-slate-500">
                  Nom &amp; signature · [Étudiant]
                </div>
              </div>
              <div>
                <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <FileSignature className="h-4 w-4" aria-hidden="true" />
                  L&apos;auditeur senior (validation)
                </div>
                <div className="mt-8 border-t border-slate-400 pt-1 text-xs text-slate-500">
                  Nom &amp; signature · [Auditeur senior]
                </div>
              </div>
            </div>
            <p className="mt-6 text-xs italic text-slate-500">
              Fait à Paris, le {today} — Document confidentiel à usage
              pédagogique.
            </p>
          </section>

          {/* Footer line */}
          <footer className="mt-8 border-t border-slate-200 pt-4 text-center text-[11px] uppercase tracking-wider text-slate-400">
            {REPORT_REF} · Cabinet d&apos;audit interne · TechFinance Corp ·
            Audit Lab
          </footer>
        </div>
      </div>
    </motion.section>
  );
}

export default AuditReportPrint;
