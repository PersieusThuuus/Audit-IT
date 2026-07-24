"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy } from "lucide-react";

// ── Props ──────────────────────────────────────────────────────────────
interface CelebrationOverlayProps {
  perfectDetection: boolean;
  accuracy: number;
  correctFlags: number;
  totalExpected: number;
}

// ── Confetti particle colors ───────────────────────────────────────────
const CONFETTI_COLORS = [
  { fill: "#10b981", label: "emerald" },   // emerald-500
  { fill: "#f59e0b", label: "amber" },      // amber-500
  { fill: "#f43f5e", label: "rose" },        // rose-500
  { fill: "#14b8a6", label: "teal" },        // teal-500
  { fill: "#ffffff", label: "white" },        // white
];

const SESSION_KEY = "audit-lab-celebration-dismissed";

// ── Particle type ──────────────────────────────────────────────────────
interface Particle {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  fallSpeed: number;
  driftSpeed: number;
  opacity: number;
  shape: "rect" | "circle" | "strip";
}

// ── Canvas confetti engine ─────────────────────────────────────────────
function createParticle(canvasW: number, canvasH: number): Particle {
  const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
  const shape: Particle["shape"] = ["rect", "circle", "strip"][Math.floor(Math.random() * 3)];
  const sizeBase = shape === "strip" ? 3 : shape === "circle" ? 5 : 6;
  const sizeVariance = shape === "strip" ? 2 : shape === "circle" ? 3 : 4;

  return {
    x: Math.random() * canvasW,
    y: -Math.random() * canvasH * 0.5, // start above the viewport
    w: sizeBase + Math.random() * sizeVariance,
    h: shape === "strip" ? sizeBase + Math.random() * 6 : sizeBase + Math.random() * sizeVariance,
    color: color.fill,
    rotation: Math.random() * 360,
    rotationSpeed: (Math.random() - 0.5) * 8,
    fallSpeed: 1.5 + Math.random() * 3,
    driftSpeed: (Math.random() - 0.5) * 1.5,
    opacity: 0.7 + Math.random() * 0.3,
    shape,
  };
}

function drawParticle(ctx: CanvasRenderingContext2D, p: Particle) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation * (Math.PI / 180));
  ctx.globalAlpha = p.opacity;
  ctx.fillStyle = p.color;

  switch (p.shape) {
    case "rect":
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      break;
    case "circle":
      ctx.beginPath();
      ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "strip":
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * 2.5);
      break;
  }

  ctx.restore();
}

// ── Component ──────────────────────────────────────────────────────────
export function CelebrationOverlay({
  perfectDetection,
  accuracy,
  correctFlags,
  totalExpected,
}: CelebrationOverlayProps) {
  const [dismissed, setDismissed] = useState<boolean>(true); // start true, check sessionStorage on mount
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animFrameRef = useRef<number>(0);
  const confettiTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Check sessionStorage on mount to avoid re-triggering
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    try {
      const stored = sessionStorage.getItem(SESSION_KEY);
      if (stored === "true") {
        setDismissed(true);
      } else {
        setDismissed(false);
      }
    } catch {
      setDismissed(false);
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Only render when perfectDetection AND not yet dismissed
  const shouldShow = perfectDetection && !dismissed;

  // ── Confetti animation ───────────────────────────────────────────────
  const startConfetti = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Resize canvas to full viewport
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Create initial batch of particles
    const particleCount = 120;
    particlesRef.current = Array.from({ length: particleCount }, () =>
      createParticle(canvas.width, canvas.height)
    );

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particlesRef.current.forEach((p) => {
        p.y += p.fallSpeed;
        p.x += p.driftSpeed;
        p.rotation += p.rotationSpeed;
        // Fade out as particles fall below 80% of screen
        if (p.y > canvas.height * 0.8) {
          p.opacity -= 0.02;
        }
        drawParticle(ctx, p);
      });

      // Remove fully transparent or below-screen particles
      particlesRef.current = particlesRef.current.filter(
        (p) => p.opacity > 0 && p.y < canvas.height + 20
      );

      if (particlesRef.current.length > 0) {
        animFrameRef.current = requestAnimationFrame(animate);
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);

    // Stop confetti after 4 seconds
    confettiTimerRef.current = setTimeout(() => {
      // Let remaining particles drain naturally — just stop adding new ones
      // The animation loop will end when all particles fade out
    }, 4000);
  }, []);

  // ── Dismiss overlay ──────────────────────────────────────────────────
  const dismiss = useCallback(() => {
    setDismissed(true);
    try {
      sessionStorage.setItem(SESSION_KEY, "true");
    } catch {
      // silent
    }
    // Cancel animation frame
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
    }
    // Clear canvas
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, []);

  // ── Start effects when shouldShow becomes true ───────────────────────
  useEffect(() => {
    if (shouldShow) {
      startConfetti();
      // Auto-dismiss after 5 seconds
      dismissTimerRef.current = setTimeout(() => {
        dismiss();
      }, 5000);
    }

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      if (confettiTimerRef.current) {
        clearTimeout(confettiTimerRef.current);
      }
      if (dismissTimerRef.current) {
        clearTimeout(dismissTimerRef.current);
      }
    };
  }, [shouldShow, startConfetti, dismiss]);

  // Handle window resize for canvas
  useEffect(() => {
    if (!shouldShow) return;

    const handleResize = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [shouldShow]);

  if (!shouldShow) return null;

  return (
    <AnimatePresence>
      {shouldShow && (
        <>
          {/* Canvas for confetti particles */}
          <canvas
            ref={canvasRef}
            className="fixed inset-0 z-[100] pointer-events-none"
            aria-hidden="true"
          />

          {/* Semi-transparent backdrop + modal */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[101] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm"
            onClick={dismiss}
            role="dialog"
            aria-modal="true"
            aria-label="Celebration overlay"
          >
            {/* Centered modal card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 20,
                delay: 0.15,
              }}
              className="relative mx-4 max-w-md w-full rounded-2xl border border-emerald-300/30 bg-white p-6 sm:p-8 shadow-2xl text-center"
              onClick={(e) => e.stopPropagation()} // prevent backdrop click dismissing when clicking inside
            >
              {/* Trophy icon */}
              <motion.div
                initial={{ scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 15,
                  delay: 0.3,
                }}
                className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100"
              >
                <Trophy className="h-8 w-8 text-emerald-600" />
              </motion.div>

              {/* Title */}
              <motion.h2
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45, duration: 0.4 }}
                className="text-2xl sm:text-3xl font-bold text-slate-900"
              >
                Investigation complète !{" "}
                <span role="img" aria-label="celebration">
                  🎉
                </span>
              </motion.h2>

              {/* Subtext */}
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.4 }}
                className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600"
              >
                Tu as signalé toutes les anomalies avant l&apos;analyse — excellent
                œil d&apos;auditeur !
              </motion.p>

              {/* Stats */}
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.75, duration: 0.4 }}
                className="mt-5 flex items-center justify-center gap-4"
              >
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5">
                  <div className="text-lg font-bold text-emerald-700 tabular-nums">
                    {correctFlags}/{totalExpected}
                  </div>
                  <div className="text-[11px] font-medium text-emerald-600">
                    Anomalies
                  </div>
                </div>
                <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5">
                  <div className="text-lg font-bold text-teal-700 tabular-nums">
                    {accuracy}%
                  </div>
                  <div className="text-[11px] font-medium text-teal-600">
                    Précision
                  </div>
                </div>
              </motion.div>

              {/* Dismiss hint */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                transition={{ delay: 1.5, duration: 0.6 }}
                className="mt-5 text-xs text-slate-400"
              >
                Se ferme automatiquement ou clique pour continuer
              </motion.p>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
