"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import {
  erpLogs,
  constats,
  cosoMapping,
  sodConflicts,
  sodMatrixRows,
  quizQuestions,
} from "@/lib/audit-data";
import { AuditHeader } from "@/components/audit/audit-header";
import { MissionBriefing } from "@/components/audit/mission-briefing";
import { LogsTable } from "@/components/audit/logs-table";
import { LogDetailDialog } from "@/components/audit/log-detail-dialog";
import { InvestigationPanel } from "@/components/audit/investigation-panel";
import { HintSystem } from "@/components/audit/hint-system";
import { AuditAnalysis } from "@/components/audit/audit-analysis";
import { ComparisonHeatmap } from "@/components/audit/comparison-heatmap";
import { FraudTimeline } from "@/components/audit/fraud-timeline";
import { RealWorldParallels } from "@/components/audit/real-world-parallels";
import { FrameworkSection } from "@/components/audit/framework-section";
import { SelfEvaluation } from "@/components/audit/self-evaluation";
import { AuditFooter } from "@/components/audit/audit-footer";
import { ScrollProgressBar, BackToTopButton } from "@/components/audit/scroll-utils";
import { CelebrationOverlay } from "@/components/audit/celebration-overlay";
import { MethodologyGlossary } from "@/components/audit/methodology-glossary";
import { AchievementBadges } from "@/components/audit/achievement-badges";
import { RiskFlowDiagram } from "@/components/audit/risk-flow-diagram";
import {
  DifficultySelector,
  DIFFICULTY_CONFIG,
  type DifficultyMode,
} from "@/components/audit/difficulty-selector";
import { AuditorNotebook } from "@/components/audit/auditor-notebook";
import { AuditCommandCenter } from "@/components/audit/audit-command-center";
import { AuditorVerdict } from "@/components/audit/auditor-verdict";
import { SectionDivider } from "@/components/audit/section-divider";
import { EvidenceChainGraph } from "@/components/audit/evidence-chain-graph";
import { KeyboardShortcutsHelp } from "@/components/audit/keyboard-shortcuts-help";
import { AuditReportPrint } from "@/components/audit/audit-report-print";
import { RiskRadar } from "@/components/audit/risk-radar";
import { AuditGuide } from "@/components/audit/audit-guide";
import { CaseSynopsis } from "@/components/audit/case-synopsis";
import { AuditAssistantChatbot } from "@/components/audit/audit-assistant-chatbot";
import { ThemeToggle } from "@/components/audit/theme-toggle";
import { ProgressRing } from "@/components/audit/progress-ring";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

// IDs attendus (anomalies réelles)
const EXPECTED_FINDING_IDS = [1, 2, 3, 4, 6, 7, 8];
const TOTAL_FINDINGS = EXPECTED_FINDING_IDS.length;

const STORAGE_KEY = "audit-lab-techfinance-v2";

interface PersistedState {
  flaggedIds: number[];
  revealed: boolean;
  timedMode: boolean;
  elapsedSeconds: number;
  quizAnswers: Record<number, number>;
  quizSubmitted: boolean;
  hintsUsed: number;
  revealedHintIds: number[];
  difficultyMode: DifficultyMode | null;
}

function loadState(): Partial<PersistedState> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Partial<PersistedState>;
  } catch {
    return null;
  }
}

function saveState(state: PersistedState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // silent
  }
}

// Hint penalty default (overridden by difficulty mode)
const DEFAULT_HINT_PENALTY = 15;

export default function Home() {
  const [flaggedIds, setFlaggedIds] = useState<number[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [timedMode, setTimedMode] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [revealedHintIds, setRevealedHintIds] = useState<number[]>([]);
  const [detailLogId, setDetailLogId] = useState<number | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [difficultyMode, setDifficultyMode] = useState<DifficultyMode | null>(null);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { toast } = useToast();

  // Hydrate from localStorage on mount
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    const saved = loadState();
    if (!saved) return;
    if (Array.isArray(saved.flaggedIds)) setFlaggedIds(saved.flaggedIds);
    if (typeof saved.revealed === "boolean") setRevealed(saved.revealed);
    if (typeof saved.timedMode === "boolean") setTimedMode(saved.timedMode);
    if (typeof saved.elapsedSeconds === "number")
      setElapsedSeconds(saved.elapsedSeconds);
    if (saved.quizAnswers) setQuizAnswers(saved.quizAnswers);
    if (typeof saved.quizSubmitted === "boolean")
      setQuizSubmitted(saved.quizSubmitted);
    if (typeof saved.hintsUsed === "number") setHintsUsed(saved.hintsUsed);
    if (Array.isArray(saved.revealedHintIds))
      setRevealedHintIds(saved.revealedHintIds);
    if (
      saved.difficultyMode === "junior" ||
      saved.difficultyMode === "senior" ||
      saved.difficultyMode === "manager"
    )
      setDifficultyMode(saved.difficultyMode);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Persist on change
  useEffect(() => {
    saveState({
      flaggedIds,
      revealed,
      timedMode,
      elapsedSeconds,
      quizAnswers,
      quizSubmitted,
      hintsUsed,
      revealedHintIds,
      difficultyMode,
    });
  }, [flaggedIds, revealed, timedMode, elapsedSeconds, quizAnswers, quizSubmitted, hintsUsed, revealedHintIds, difficultyMode]);

  // Timer logic
  useEffect(() => {
    const shouldRun = timedMode && !revealed && flaggedIds.length > 0;
    if (shouldRun && !timerRef.current) {
      timerRef.current = setInterval(() => {
        setElapsedSeconds((s) => s + 1);
      }, 1000);
    } else if (!shouldRun && timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    return () => {
      if (timerRef.current && !shouldRun) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [timedMode, revealed, flaggedIds.length]);

  const toggleFlag = useCallback((id: number) => {
    setFlaggedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }, []);

  const viewDetail = useCallback((id: number) => {
    setDetailLogId(id);
    setDetailOpen(true);
  }, []);

  const closeDetail = useCallback(() => {
    setDetailOpen(false);
    setDetailLogId(null);
  }, []);

  const toggleReveal = useCallback(() => {
    setRevealed((v) => {
      const next = !v;
      if (next) {
        setTimeout(() => {
          document
            .getElementById("analyse")
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 120);
      }
      return next;
    });
  }, []);

  const toggleTimedMode = useCallback(() => {
    setTimedMode((v) => {
      const next = !v;
      if (next) {
        toast({
          title: "Mode chronométré activé",
          description:
            "Le chrono démarre dès ton premier signalement et s'arrête à la révélation de l'analyse.",
        });
      } else {
        toast({
          title: "Mode chronométré désactivé",
          description: "Le timer a été remis à zéro.",
        });
        setElapsedSeconds(0);
      }
      return next;
    });
  }, [toast]);

  const handleResetRequest = useCallback(() => {
    setResetDialogOpen(true);
  }, []);

  const handleResetConfirm = useCallback(() => {
    setFlaggedIds([]);
    setRevealed(false);
    setElapsedSeconds(0);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setHintsUsed(0);
    setRevealedHintIds([]);
    setDifficultyMode(null);
    setResetDialogOpen(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    toast({
      title: "Session réinitialisée",
      description: "Tous tes signalements, indices, réponses et le niveau choisi ont été effacés.",
    });
  }, [toast]);

  const handleDifficultyChange = useCallback((mode: DifficultyMode) => {
    setDifficultyMode(mode);
    const cfg = DIFFICULTY_CONFIG[mode];
    toast({
      title: `Niveau ${cfg.label} sélectionné`,
      description: `${cfg.maxHints} indice${cfg.maxHints > 1 ? "s" : cfg.maxHints === 0 ? "" : ""} disponible${cfg.maxHints > 1 ? "s" : ""} · Précision plafonnée à ${cfg.accuracyCap}%`,
    });
  }, [toast]);

  // Hint system: reveal one unflagged expected ID at a time
  const handleUseHint = useCallback(() => {
    const maxHints = difficultyMode
      ? DIFFICULTY_CONFIG[difficultyMode].maxHints
      : 3;
    const hintPenaltyPct = difficultyMode
      ? DIFFICULTY_CONFIG[difficultyMode].hintPenaltyPct
      : DEFAULT_HINT_PENALTY;
    const allExpected = EXPECTED_FINDING_IDS;
    const nextId = allExpected.find(
      (id) => !flaggedIds.includes(id) && !revealedHintIds.includes(id)
    );
    if (!nextId || hintsUsed >= maxHints) return;

    setHintsUsed((h) => h + 1);
    setRevealedHintIds((prev) => [...prev, nextId]);

    const log = erpLogs.find((l) => l.id === nextId);
    const group = [
      { code: "P1", ids: [3, 4, 6], label: "Conflit SoD" },
      { code: "P2", ids: [1, 2], label: "Accès PAM suspect" },
      { code: "P3", ids: [7, 8], label: "Contournement" },
    ].find((g) => g.ids.includes(nextId));

    toast({
      title: `Indice #${hintsUsed + 1} : regarde le log #${nextId}`,
      description: `Le problème ${group?.code} (${group?.label}) est lié à l'événement à ${log?.time}. Ta précision baisse de ${hintPenaltyPct}%.`,
    });
  }, [flaggedIds, revealedHintIds, hintsUsed, difficultyMode, toast]);

  const hintPenaltyPct = difficultyMode
    ? DIFFICULTY_CONFIG[difficultyMode].hintPenaltyPct
    : DEFAULT_HINT_PENALTY;
  const accuracyCap = difficultyMode
    ? DIFFICULTY_CONFIG[difficultyMode].accuracyCap
    : 100;
  const maxHints = difficultyMode
    ? DIFFICULTY_CONFIG[difficultyMode].maxHints
    : 3;
  const hintPenalty = hintsUsed * hintPenaltyPct;

  const handleExport = useCallback(() => {
    const correct = flaggedIds.filter((id) =>
      EXPECTED_FINDING_IDS.includes(id)
    ).length;
    const falsePositives = flaggedIds.filter(
      (id) => !EXPECTED_FINDING_IDS.includes(id)
    ).length;
    const missed = EXPECTED_FINDING_IDS.filter(
      (id) => !flaggedIds.includes(id)
    ).length;
    const rawAccuracy =
      correct + falsePositives > 0
        ? Math.round((correct / (correct + falsePositives)) * 100)
        : 0;
    const accuracy = Math.min(
      accuracyCap,
      Math.max(0, rawAccuracy - hintPenalty)
    );

    const report = {
      meta: {
        entity: "TechFinance Corp",
        perimeter: "ERP financier",
        period: "15 octobre 2023",
        mission: "ITGC / SoD",
        exportedAt: new Date().toISOString(),
      },
      investigation: {
        flaggedLogs: flaggedIds,
        flaggedCount: flaggedIds.length,
        correctDetections: correct,
        falsePositives,
        missed,
        rawAccuracyPct: rawAccuracy,
        hintPenaltyPct: hintPenalty,
        accuracyCapPct: accuracyCap,
        finalAccuracyPct: accuracy,
        hintsUsed,
        maxHintsAllowed: maxHints,
        difficultyMode,
        revealed,
        timedMode,
        elapsedSeconds,
      },
      quiz: quizSubmitted
        ? {
            submitted: true,
            score: quizQuestions.filter(
              (q) => quizAnswers[q.id] === q.correct
            ).length,
            total: quizQuestions.length,
            answers: quizAnswers,
          }
        : { submitted: false },
      expectedFindings: EXPECTED_FINDING_IDS,
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `audit-lab-techfinance-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Rapport d'audit exporté",
      description: "Le fichier JSON a été téléchargé.",
    });
  }, [flaggedIds, revealed, timedMode, elapsedSeconds, quizAnswers, quizSubmitted, hintPenalty, accuracyCap, maxHints, difficultyMode, hintsUsed, toast]);

  const handleQuizChange = useCallback(
    (qid: number, opt: number) => {
      setQuizAnswers((prev) => ({ ...prev, [qid]: opt }));
    },
    []
  );
  const handleQuizSubmit = useCallback(() => {
    setQuizSubmitted(true);
  }, []);
  const handleQuizReset = useCallback(() => {
    setQuizAnswers({});
    setQuizSubmitted(false);
  }, []);

  // ── Keyboard shortcuts ───────────────────────────────────────────────
  // Must be declared after all the callbacks it references (toggleReveal,
  // toggleTimedMode, handleUseHint, handleExport).
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Skip if user is typing in an input/textarea/select/contentEditable
      const target = e.target as HTMLElement | null;
      const isTyping =
        !!target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (isTyping) return;
      // Skip if a modifier is held (so Ctrl+R, Cmd+P still work natively)
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      // Keys 1–0 toggle flag for log IDs 1–10
      if (!revealed && !detailOpen) {
        const keyMap: Record<string, number> = {
          "1": 1, "2": 2, "3": 3, "4": 4, "5": 5,
          "6": 6, "7": 7, "8": 8, "9": 9, "0": 10,
        };
        const id = keyMap[e.key];
        if (id !== undefined) {
          e.preventDefault();
          toggleFlag(id);
          return;
        }
      }
      // Escape closes detail dialog
      if (e.key === "Escape" && detailOpen) {
        closeDetail();
        return;
      }
      // Single-letter shortcuts (uppercase too)
      const k = e.key.toLowerCase();
      if (k === "r" && !revealed) {
        e.preventDefault();
        toggleReveal();
      } else if (k === "t" && !revealed) {
        e.preventDefault();
        toggleTimedMode();
      } else if (k === "i" && !revealed) {
        e.preventDefault();
        handleUseHint();
      } else if (k === "e") {
        e.preventDefault();
        handleExport();
      } else if (k === "p" && revealed) {
        e.preventDefault();
        window.print();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [revealed, detailOpen, toggleFlag, closeDetail, toggleReveal, toggleTimedMode, handleUseHint, handleExport]);

  const detailLog = detailLogId
    ? erpLogs.find((l) => l.id === detailLogId)
    : null;

  // ── Perfect detection check (all 7 expected flagged before reveal) ───
  const correctFlags = flaggedIds.filter((id) =>
    EXPECTED_FINDING_IDS.includes(id)
  ).length;
  const falsePositives = flaggedIds.filter(
    (id) => !EXPECTED_FINDING_IDS.includes(id)
  ).length;
  const rawAccuracy =
    correctFlags + falsePositives > 0
      ? Math.round((correctFlags / (correctFlags + falsePositives)) * 100)
      : 0;
  const accuracy = Math.min(
    accuracyCap,
    Math.max(0, rawAccuracy - hintPenalty)
  );
  const perfectDetection =
    !revealed && correctFlags === TOTAL_FINDINGS && falsePositives === 0;

  const difficultyLocked =
    flaggedIds.length > 0 || hintsUsed > 0 || revealed;

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <div className="no-print"><ScrollProgressBar /></div>

      <AuditHeader
        flaggedCount={flaggedIds.length}
        totalFindings={TOTAL_FINDINGS}
        timedMode={timedMode}
        elapsedSeconds={elapsedSeconds}
      />

      <main className="flex-1">
        <MissionBriefing />

        <SectionDivider variant="emerald" compact />

        <DifficultySelector
          currentMode={difficultyMode}
          onModeChange={handleDifficultyChange}
          isLocked={difficultyLocked}
        />

        <SectionDivider variant="amber" compact />

        <LogsTable
          logs={erpLogs}
          flaggedIds={flaggedIds}
          onToggleFlag={toggleFlag}
          onViewDetail={viewDetail}
          revealed={revealed}
        />

        <LogDetailDialog
          log={detailLog ?? null}
          open={detailOpen}
          onClose={closeDetail}
          revealed={revealed}
        />

        <SectionDivider variant="slate" compact />

        <InvestigationPanel
          flaggedIds={flaggedIds}
          totalFindings={TOTAL_FINDINGS}
          revealed={revealed}
          timedMode={timedMode}
          elapsedSeconds={elapsedSeconds}
          hintPenalty={hintPenalty}
          hintsUsed={hintsUsed}
          maxHints={maxHints}
          accuracyCap={accuracyCap}
          difficultyMode={difficultyMode}
          revealedHintIds={revealedHintIds}
          onToggleReveal={toggleReveal}
          onToggleTimedMode={toggleTimedMode}
          onReset={handleResetRequest}
          onExport={handleExport}
          onUseHint={handleUseHint}
        />

        <AuditAnalysis constats={constats} revealed={revealed} />

        {revealed && <SectionDivider variant="emerald" label="Synthèse" />}

        <CaseSynopsis revealed={revealed} />

        {revealed && <SectionDivider variant="rose" label="Chaîne causale" />}

        <RiskFlowDiagram revealed={revealed} />

        {revealed && <SectionDivider variant="amber" label="Traçabilité" />}

        <EvidenceChainGraph revealed={revealed} />

        {revealed && <SectionDivider variant="fuchsia" label="Chronologie" />}

        <FraudTimeline revealed={revealed} />

        {revealed && <SectionDivider variant="fuchsia" label="Radar" />}

        <RiskRadar revealed={revealed} />

        {revealed && <SectionDivider variant="teal" label="Cas réels" />}

        {revealed && <RealWorldParallels revealed={revealed} />}

        {revealed && <SectionDivider variant="slate" label="Bilan" />}

        <ComparisonHeatmap
          logs={erpLogs}
          flaggedIds={flaggedIds}
          revealed={revealed}
          hintPenalty={hintPenalty}
        />

        {revealed && (
          <FrameworkSection
            sodConflicts={sodConflicts}
            cosoMapping={cosoMapping}
            sodMatrixRows={sodMatrixRows}
          />
        )}

        {revealed && <SectionDivider variant="amber" label="Référentiel" />}

        <MethodologyGlossary revealed={revealed} />

        {revealed && <SectionDivider variant="emerald" label="Réussites" />}

        <AchievementBadges
          flaggedIds={flaggedIds}
          revealed={revealed}
          quizSubmitted={quizSubmitted}
          quizAnswers={quizAnswers}
          hintsUsed={hintsUsed}
          timedMode={timedMode}
          elapsedSeconds={elapsedSeconds}
        />

        {revealed && (
          <SelfEvaluation
            questions={quizQuestions}
            externalAnswers={quizAnswers}
            externalSubmitted={quizSubmitted}
            onAnswer={handleQuizChange}
            onSubmit={handleQuizSubmit}
            onReset={handleQuizReset}
          />
        )}

        {/* Auditor's final verdict — appears only after reveal + quiz submitted */}
        {revealed && quizSubmitted && (
          <AuditorVerdict
            revealed={revealed}
            quizSubmitted={quizSubmitted}
            correctFlags={correctFlags}
            totalFindings={TOTAL_FINDINGS}
            falsePositives={falsePositives}
            missed={TOTAL_FINDINGS - correctFlags}
            accuracy={accuracy}
            hintPenalty={hintPenalty}
            hintsUsed={hintsUsed}
            timedMode={timedMode}
            elapsedSeconds={elapsedSeconds}
            quizCorrectCount={quizQuestions.filter(
              (q) => quizAnswers[q.id] === q.correct,
            ).length}
            quizTotal={quizQuestions.length}
            onReset={handleResetRequest}
          />
        )}

        {/* Printable audit report — appears only after reveal + quiz submitted */}
        {revealed && quizSubmitted && (
          <AuditReportPrint
            revealed={revealed}
            quizSubmitted={quizSubmitted}
            flaggedIds={flaggedIds}
            correctFlags={correctFlags}
            falsePositives={falsePositives}
            missed={TOTAL_FINDINGS - correctFlags}
            accuracy={accuracy}
            hintPenalty={hintPenalty}
            hintsUsed={hintsUsed}
            timedMode={timedMode}
            elapsedSeconds={elapsedSeconds}
            quizCorrectCount={quizQuestions.filter(
              (q) => quizAnswers[q.id] === q.correct,
            ).length}
            quizTotal={quizQuestions.length}
            difficultyMode={difficultyMode}
          />
        )}
      </main>

      <AuditFooter />
      <div className="no-print"><BackToTopButton /></div>

      {/* Auditor's Notebook — floating button + slide-out drawer */}
      <div className="no-print">
        <AuditorNotebook flaggedIds={flaggedIds} />
        <AuditGuide />
        <AuditAssistantChatbot revealed={revealed} />
        <ThemeToggle />
      </div>

      {/* Audit Command Center — sticky floating mini-dashboard */}
      <div className="no-print">
        <AuditCommandCenter
          flaggedCount={flaggedIds.length}
          totalFindings={TOTAL_FINDINGS}
          correctFlags={correctFlags}
          falsePositives={falsePositives}
          missed={TOTAL_FINDINGS - correctFlags}
          accuracy={accuracy}
          hintPenalty={hintPenalty}
          revealed={revealed}
          problemGroups={[
            {
              code: "P1",
              label: "Conflit SoD",
              ids: [3, 4, 6],
              flaggedCount: [3, 4, 6].filter((id) => flaggedIds.includes(id)).length,
            },
            {
              code: "P2",
              label: "Accès PAM suspect",
              ids: [1, 2],
              flaggedCount: [1, 2].filter((id) => flaggedIds.includes(id)).length,
            },
            {
              code: "P3",
              label: "Contournement",
              ids: [7, 8],
              flaggedCount: [7, 8].filter((id) => flaggedIds.includes(id)).length,
            },
          ]}
        />
      </div>

      {/* Reset confirmation dialog */}
      <AlertDialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Réinitialiser la session d'audit ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action efface définitivement tes signalements ({flaggedIds.length}),
              indices utilisés ({hintsUsed}), réponses au quiz, le niveau de difficulté choisi,
              et remet le chrono à zéro. Le caret d'audit (notes) est conservé.
              Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleResetConfirm}
              className="bg-rose-600 hover:bg-rose-700 focus-visible:ring-rose-500"
            >
              Oui, réinitialiser
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Celebration overlay for perfect detection */}
      <CelebrationOverlay
        perfectDetection={perfectDetection}
        accuracy={accuracy}
        correctFlags={correctFlags}
        totalExpected={TOTAL_FINDINGS}
      />

      {/* Keyboard shortcuts help — floating button + dialog (? key) */}
      <div className="no-print">
        <KeyboardShortcutsHelp revealed={revealed} />
      </div>
    </div>
  );
}
