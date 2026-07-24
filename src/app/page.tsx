"use client";

import { useState, useCallback } from "react";
import { erpLogs, constats, cosoMapping, sodConflicts, quizQuestions } from "@/lib/audit-data";
import { AuditHeader } from "@/components/audit/audit-header";
import { MissionBriefing } from "@/components/audit/mission-briefing";
import { LogsTable } from "@/components/audit/logs-table";
import { InvestigationPanel } from "@/components/audit/investigation-panel";
import { AuditAnalysis } from "@/components/audit/audit-analysis";
import { FrameworkSection } from "@/components/audit/framework-section";
import { SelfEvaluation } from "@/components/audit/self-evaluation";
import { AuditFooter } from "@/components/audit/audit-footer";

// Nombre total d'anomalies attendues (IDs des logs liés aux 3 problèmes)
const EXPECTED_FINDING_IDS = [1, 2, 3, 4, 6, 7, 8];
const TOTAL_FINDINGS = EXPECTED_FINDING_IDS.length;

export default function Home() {
  const [flaggedIds, setFlaggedIds] = useState<number[]>([]);
  const [revealed, setRevealed] = useState(false);

  const toggleFlag = useCallback((id: number) => {
    setFlaggedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }, []);

  const toggleReveal = useCallback(() => {
    setRevealed((v) => !v);
    // Scroller vers l'analyse quand on révèle
    if (!revealed) {
      setTimeout(() => {
        document
          .getElementById("analyse")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }, [revealed]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <AuditHeader
        flaggedCount={flaggedIds.length}
        totalFindings={TOTAL_FINDINGS}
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
          onToggleReveal={toggleReveal}
        />

        <AuditAnalysis constats={constats} revealed={revealed} />

        {revealed && (
          <FrameworkSection
            sodConflicts={sodConflicts}
            cosoMapping={cosoMapping}
          />
        )}

        {revealed && <SelfEvaluation questions={quizQuestions} />}
      </main>

      <AuditFooter />
    </div>
  );
}
