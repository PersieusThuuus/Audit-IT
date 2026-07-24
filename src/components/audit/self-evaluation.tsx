"use client";

import { useState, useEffect, useRef, useCallback } from "react";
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

// ── Confetti burst particles for correct answers ────────────────────
function ConfettiBurst({ active }: { active: boolean }) {
  const particles = useRef(
    Array.from({ length: 5 }, (_, i) => ({
      id: i,
      angle: (i * 72) + Math.random() * 30, // spread evenly around 360deg
      distance: 20 + Math.random() * 15,
      size: 3 + Math.random() * 3,
      color: ["#10b981", "#f59e0b", "#14b8a6", "#f43f5e", "#a855f7"][i],
    }))
  );

  if (!active) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-20 overflow-visible" aria-hidden="true">
      {particles.current.map((p) => (
        <motion.div
          key={p.id}
          className="absolute left-1/2 top-1/2 rounded-full"
          style={{
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
          }}
          initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
          animate={{
            x: Math.cos(p.angle * (Math.PI / 180)) * p.distance,
            y: Math.sin(p.angle * (Math.PI / 180)) * p.distance,
            scale: [0, 1, 0.5],
            opacity: [1, 1, 0],
          }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      ))}
    </div>
  );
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
  const [selectedBounce, setSelectedBounce] = useState<{ qid: number; opt: number } | null>(null);
  const [wrongShake, setWrongShake] = useState<{ qid: number; opt: number } | null>(null);
  const [confettiQid, setConfettiQid] = useState<number | null>(null);
  const [displayedScore, setDisplayedScore] = useState(0);
  const prevAnswersRef = useRef(answers);

  const score = questions.filter(
    (q) => answers[q.id] === q.correct
  ).length;
  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const allAnswered = questions.every((q) => answers[q.id] !== undefined);

  const handleSelect = useCallback((qid: number, opt: number) => {
    if (submitted) return;
    setSelectedBounce({ qid, opt });
    setTimeout(() => setSelectedBounce(null), 400);
    onAnswer?.(qid, opt);
  }, [submitted, onAnswer]);

  // Detect wrong answers after submission for shake animation
  useEffect(() => {
    if (submitted) {
      questions.forEach((q) => {
        const selected = answers[q.id];
        if (selected !== undefined && selected !== q.correct) {
          setWrongShake({ qid: q.id, opt: selected });
        }
      });
      setTimeout(() => setWrongShake(null), 600);
    }
  }, [submitted, answers, questions]);

  // Detect correct answers for confetti
  useEffect(() => {
    if (submitted) {
      questions.forEach((q) => {
        if (answers[q.id] === q.correct) {
          setConfettiQid(q.id);
        }
      });
      // Brief confetti display
      setTimeout(() => setConfettiQid(null), 800);
    }
  }, [submitted, answers, questions]);

  // Animated score reveal: count up from 0 to actual score
  useEffect(() => {
    if (!submitted) {
      return;
    }
    const target = score;
    if (target === 0) {
      return;
    }
    let current = 0;
    const stepTime = 600 / target; // total duration ~600ms
    const timer = setInterval(() => {
      current += 1;
      setDisplayedScore(current);
      if (current >= target) {
        clearInterval(timer);
      }
    }, stepTime);
    return () => clearInterval(timer);
  }, [submitted, score]);

  const reset = () => {
    onReset?.();
  };

  const scoreColor =
    score === questions.length
      ? "text-emerald-600"
      : score >= questions.length - 1
        ? "text-amber-600"
        : "text-rose-600";

  const progressPct = questions.length > 0 ? (answeredCount / questions.length) * 100 : 0;

  return (
    <section
      id="quiz"
      className="scroll-mt-20 border-t border-slate-200 bg-slate-50"
    >
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Animated progress bar showing how many questions answered vs total */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          style={{ transformOrigin: "left" }}
          transition={{ duration: 0.4 }}
          className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-slate-200"
        >
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-400"
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.3 }}
          />
        </motion.div>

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
            const isConfettiActive = confettiQid === q.id;
            return (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: qi * 0.08 }}
                className="relative rounded-2xl border border-slate-200/80 bg-white/90 backdrop-blur-sm p-5 shadow-md shadow-slate-100/40 sm:p-6"
              >
                {/* Confetti burst overlay */}
                <ConfettiBurst active={isConfettiActive} />

                <div className="flex items-start gap-3">
                  {/* Staggered entrance animation on question number circles */}
                  <motion.span
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18, delay: qi * 0.06 }}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 font-mono text-xs font-bold text-white"
                  >
                    {qi + 1}
                  </motion.span>
                  <h3 className="text-base font-semibold text-slate-900">
                    {q.question}
                  </h3>
                </div>

                <div className="mt-4 space-y-2 pl-10">
                  {q.options.map((opt, oi) => {
                    const isSelected = selected === oi;
                    const showCorrect = submitted && oi === q.correct;
                    const showWrong = submitted && isSelected && oi !== q.correct;
                    const isBouncing = selectedBounce?.qid === q.id && selectedBounce?.opt === oi;
                    const isShaking = wrongShake?.qid === q.id && wrongShake?.opt === oi;
                    return (
                      <motion.button
                        key={oi}
                        onClick={() => handleSelect(q.id, oi)}
                        disabled={submitted}
                        animate={{
                          scale: isBouncing ? [1, 1.05, 1] : 1,
                          x: isShaking ? [0, -4, 4, -4, 4, 0] : 0,
                        }}
                        transition={{ duration: isBouncing ? 0.3 : isShaking ? 0.5 : 0.2 }}
                        whileHover={!submitted ? { scale: 1.02, boxShadow: "0 2px 8px rgba(0,0,0,0.08)" } : {}}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-sm transition-all duration-200",
                          !submitted &&
                            isSelected &&
                            "border-emerald-400 bg-emerald-50/80 text-slate-900 shadow-sm shadow-emerald-100/50 ring-1 ring-emerald-200/50",
                          !submitted &&
                            !isSelected &&
                            "border-slate-200 bg-white/80 hover:border-slate-300 hover:bg-slate-50 hover:shadow-sm backdrop-blur-sm",
                          showCorrect &&
                            "border-emerald-500 bg-emerald-50 text-emerald-900 shadow-md shadow-emerald-100/50",
                          showWrong &&
                            "border-rose-400 bg-rose-50 text-rose-900 animate-shake",
                          submitted &&
                            !showCorrect &&
                            !showWrong &&
                            "border-slate-200/80 bg-white/60 text-slate-500 backdrop-blur-sm"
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
                      </motion.button>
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
                    {displayedScore} / {questions.length}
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
