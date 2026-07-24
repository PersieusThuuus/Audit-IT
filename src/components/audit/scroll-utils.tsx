"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ScrollProgressBar() {
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrolled = window.scrollY;
      setScrollPct(docHeight > 0 ? Math.min((scrolled / docHeight) * 100, 100) : 0);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Glow intensity increases with progress
  const glowIntensity = Math.min(scrollPct / 100, 1);

  return (
    <div className="fixed top-0 left-0 z-50 h-1.5 w-full bg-transparent">
      <motion.div
        className="relative h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-300"
        style={{
          width: `${scrollPct}%`,
          boxShadow: `0 0 ${8 + glowIntensity * 12}px rgba(16,185,129,${0.4 + glowIntensity * 0.3})`,
        }}
        transition={{ duration: 0.1 }}
      >
        {/* Shimmer streak that slides across periodically */}
        <motion.div
          className="absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <motion.div
            className="absolute h-full w-[40%] bg-gradient-to-r from-transparent via-white/30 to-transparent"
            animate={{ left: ["-40%", "120%"] }}
            transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 2, ease: "easeInOut" }}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}

export function BackToTopButton() {
  const [visible, setVisible] = useState(false);
  const [ripple, setRipple] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 600);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = useCallback(() => {
    setRipple(true);
    setTimeout(() => setRipple(false), 600);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.5, rotate: -180 }}
          animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
          exit={{ opacity: 0, y: 20, scale: 0.5, rotate: 180 }}
          transition={{ duration: 0.5, type: "spring", stiffness: 200, damping: 15 }}
          className="fixed bottom-6 right-6 z-40"
        >
          <Button
            size="sm"
            onClick={scrollToTop}
            className={cn(
              "relative h-10 w-10 rounded-full bg-white/80 text-slate-900 shadow-lg backdrop-blur-md ring-1 ring-slate-200/80 hover:bg-white hover:shadow-xl hover:ring-slate-300 transition-all duration-200 p-0",
              ripple && "animate-ripple"
            )}
          >
            <ArrowUp className="h-4 w-4" />
          </Button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── Animated Counter ────────────────────────────────────────────────────────
// Smoothly interpolates from previous value to new value over 600ms
export function AnimatedCounter({
  value,
  duration = 0.6,
  className = "",
}: {
  value: number;
  duration?: number;
  className?: string;
}) {
  const [displayed, setDisplayed] = useState(value);
  const isAnimatingRef = useRef(false);
  const prevValueRef = useRef(value);
  const animFrameRef = useRef<number>(0);

  useEffect(() => {
    const prevValue = prevValueRef.current;
    prevValueRef.current = value;

    if (prevValue === value) return;

    // Smooth interpolation from previous value to new value
    isAnimatingRef.current = true;
    const startTime = Date.now();
    const totalDuration = duration * 1000;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / totalDuration, 1);
      // Ease-out cubic for smooth feel
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(prevValue + (value - prevValue) * eased);
      setDisplayed(current);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        setDisplayed(value);
        isAnimatingRef.current = false;
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [value, duration]);

  return (
    <motion.span
      key={value}
      initial={{ opacity: 0.5, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.15 }}
      className={className}
    >
      {displayed}
    </motion.span>
  );
}

