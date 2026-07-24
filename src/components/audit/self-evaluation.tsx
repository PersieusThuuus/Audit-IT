"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Brain, Check, X, RotateCcw, Trophy } from "lucide-react";
import { type QuizQuestion } from "@/lib/audit-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Props {
  questions: QuizQuestion[];
  // Controlled mode (persistence)
  externalAnswers?: Record<number, number>;
  externalSubmitted?: boolean;
  onAnswer?: (qid: number, opt: number) => void;
  onSubmit?: () => void;
  onReset?: () => void;
}

export function SelfEvaluation({
  questions,
  externalAnswers,
  externalSubmitted,
  onAnswer,
  onSubmit,
  onReset,
}: Props) {
  const answers = externalAnswers ?? {};
  const submitted = externalSubmitted ?? false;

  const score = questions.filter(
    (q) => answers[q.id] === q.correct
  ).length;
  const allAnswered = questions.every((q) => answers[q.id] !== undefined);

  const handleSelect = (qid: number, opt: number) => {
    if (submitted) return;
    onAnswer?.(qid, opt);
  };

  const reset = () => {
    onReset?.();
  };

  const scoreColor =
    score === questions.length
      ? "text-emerald-600"
      : score >= questions.length - 1
        ? "text-amber-600"
        : "text-rose-600";

  return (
    <section
      id="quiz"
      className="scroll-mt-20 border-t border-slate-200 bg-slate-50"
    >
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100 text-emerald-700 shadow-sm"
          >
            <Brain className="h-6 w-6" />
          </motion.div>
          <Badge className="mt-3 border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-200">
            Auto-évaluation
          </Badge>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            Teste ta compréhension
          </h2>
          <p className="mt-2 text-slate-600">
            {questions.length} questions pour ancrer les concepts clés de ce cas d&apos;audit.
          </p>
        </div>

        <div className="space-y-5">
          {questions.map((q, qi) => {
            const selected = answers[q.id];
            const isCorrect = submitted && selected === q.correct;
            const isWrong =
              submitted && selected !== undefined && selected !== q.correct;
            return (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: qi * 0.08 }}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 font-mono text-xs font-bold text-white">
                    {qi + 1}
                  </span>
                  <h3 className="text-base font-semibold text-slate-900">
                    {q.question}
                  </h3>
                </div>

                <div className="mt-4 space-y-2 pl-10">
                  {q.options.map((opt, oi) => {
                    const isSelected = selected === oi;
                    const showCorrect = submitted && oi === q.correct;
                    const showWrong = submitted && isSelected && oi !== q.correct;
                    return (
                      <button
                        key={oi}
                        onClick={() => handleSelect(q.id, oi)}
                        disabled={submitted}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-all",
                          !submitted &&
                            isSelected &&
                            "border-emerald-400 bg-emerald-50 text-slate-900",
                          !submitted &&
                            !isSelected &&
                            "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50",
                          showCorrect &&
                            "border-emerald-500 bg-emerald-50 text-emerald-900",
                          showWrong &&
                            "border-rose-400 bg-rose-50 text-rose-900",
                          submitted &&
                            !showCorrect &&
                            !showWrong &&
                            "border-slate-200 bg-white text-slate-500"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold",
                            !submitted && isSelected
                              ? "border-emerald-500 bg-emerald-500 text-white"
                              : "border-slate-300 text-slate-400",
                            showCorrect && "border-emerald-500 bg-emerald-500 text-white",
                            showWrong && "border-rose-500 bg-rose-500 text-white"
                          )}
                        >
                          {showCorrect ? (
                            <Check className="h-3 w-3" />
                          ) : showWrong ? (
                            <X className="h-3 w-3" />
                          ) : (
                            String.fromCharCode(65 + oi)
                          )}
                        </span>
                        <span className="flex-1">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence>
                  {submitted && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className={cn(
                        "mt-3 ml-10 rounded-lg border p-3 text-sm",
                        isCorrect
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-amber-200 bg-amber-50 text-amber-800"
                      )}
                    >
                      <p className="font-semibold">
                        {isCorrect ? "✓ Correct !" : "Explication :"}
                      </p>
                      <p className="mt-1 text-slate-700">{q.explanation}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Footer du quiz */}
        <div className="mt-6 flex flex-col items-center gap-4">
          <AnimatePresence>
            {submitted && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-sm"
              >
                <Trophy
                  className={cn(
                    "h-6 w-6",
                    score === questions.length
                      ? "text-amber-500"
                      : "text-slate-400"
                  )}
                />
                <div>
                  <p className="text-sm text-slate-500">Ton score</p>
                  <p className={cn("text-2xl font-bold tabular-nums", scoreColor)}>
                    {score} / {questions.length}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {!submitted ? (
            <Button
              size="lg"
              disabled={!allAnswered}
              onClick={() => onSubmit?.()}
              className="bg-slate-900 text-white hover:bg-slate-800"
            >
              <Check className="mr-2 h-4 w-4" />
              Valider mes réponses
            </Button>
          ) : (
            <Button variant="outline" size="lg" onClick={reset}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Recommencer
            </Button>
          )}
          {!allAnswered && !submitted && (
            <p className="text-xs text-slate-400">
              Réponds aux {questions.length} questions pour valider.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
