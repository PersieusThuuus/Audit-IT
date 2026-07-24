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
import { InvestigationPanel } from "@/components/audit/investigation-panel";
import { AuditAnalysis } from "@/components/audit/audit-analysis";
import { ComparisonHeatmap } from "@/components/audit/comparison-heatmap";
import { FrameworkSection } from "@/components/audit/framework-section";
import { SelfEvaluation } from "@/components/audit/self-evaluation";
import { AuditFooter } from "@/components/audit/audit-footer";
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

export default function Home() {
  const [flaggedIds, setFlaggedIds] = useState<number[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [timedMode, setTimedMode] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { toast } = useToast();

  // Hydrate from localStorage on mount.
  // This is the canonical pattern for persisting client state across reloads
  // in an SSR'd Next.js app — setState here is intentional and safe (runs once).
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
    });
  }, [flaggedIds, revealed, timedMode, elapsedSeconds, quizAnswers, quizSubmitted]);

  // Timer logic: starts when timedMode is ON and at least one flag exists;
  // stops when revealed.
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

  const handleReset = useCallback(() => {
    setFlaggedIds([]);
    setRevealed(false);
    setElapsedSeconds(0);
    setQuizAnswers({});
    setQuizSubmitted(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    toast({
      title: "Session réinitialisée",
      description: "Tous tes signalements et réponses ont été effacés.",
    });
  }, [toast]);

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
    const accuracy =
      correct + falsePositives > 0
        ? Math.round((correct / (correct + falsePositives)) * 100)
        : 0;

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
        accuracyPct: accuracy,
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
  }, [flaggedIds, revealed, timedMode, elapsedSeconds, quizAnswers, quizSubmitted, toast]);

  // Sync quiz state up from child (the quiz manages its own answers but we
  // also persist them via the parent).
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

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <AuditHeader
        flaggedCount={flaggedIds.length}
        totalFindings={TOTAL_FINDINGS}
        timedMode={timedMode}
        elapsedSeconds={elapsedSeconds}
      />

      <main className="flex-1">
        <MissionBriefing />

        <LogsTable
          logs={erpLogs}
          flaggedIds={flaggedIds}
          onToggleFlag={toggleFlag}
          revealed={revealed}
        />

        <InvestigationPanel
          flaggedIds={flaggedIds}
          totalFindings={TOTAL_FINDINGS}
          revealed={revealed}
          timedMode={timedMode}
          elapsedSeconds={elapsedSeconds}
          onToggleReveal={toggleReveal}
          onToggleTimedMode={toggleTimedMode}
          onReset={handleReset}
          onExport={handleExport}
        />

        <AuditAnalysis constats={constats} revealed={revealed} />

        <ComparisonHeatmap
          logs={erpLogs}
          flaggedIds={flaggedIds}
          revealed={revealed}
        />

        {revealed && (
          <FrameworkSection
            sodConflicts={sodConflicts}
            cosoMapping={cosoMapping}
            sodMatrixRows={sodMatrixRows}
          />
        )}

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
      </main>

      <AuditFooter />
    </div>
  );
}
