"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, Loader2, Square, Play } from "lucide-react";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────────────────────
//  TtsPlayer — small inline audio player that POSTs to /api/tts and plays
//  the returned WAV. Designed to be embedded in cards/headers.
//
//  Props:
//    text: string           — the text to narrate (will be server-trimmed to 1024)
//    label?: string         — accessible label, defaults to "Écouter"
//    className?: string     — additional className for the button
//    size?: "sm" | "md"     — button size
// ─────────────────────────────────────────────────────────────────────────────

interface TtsPlayerProps {
  text: string;
  label?: string;
  className?: string;
  size?: "sm" | "md";
}

type PlayerState = "idle" | "loading" | "playing" | "error";

export function TtsPlayer({
  text,
  label = "Écouter",
  className,
  size = "sm",
}: TtsPlayerProps) {
  const [state, setState] = useState<PlayerState>("idle");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  // Cleanup audio + object URL on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, []);

  const stopPlayback = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setState("idle");
  }, []);

  const handlePlay = useCallback(async () => {
    // If currently playing, stop
    if (state === "playing") {
      stopPlayback();
      return;
    }

    setState("loading");

    try {
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          voice: "tongtong",
          speed: 1.0,
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err?.error || `HTTP ${response.status}`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      objectUrlRef.current = url;

      const audio = new Audio(url);
      audioRef.current = audio;

      audio.onended = () => {
        setState("idle");
        // Revoke URL after playback
        if (objectUrlRef.current) {
          URL.revokeObjectURL(objectUrlRef.current);
          objectUrlRef.current = null;
        }
      };
      audio.onerror = () => {
        setState("error");
        if (objectUrlRef.current) {
          URL.revokeObjectURL(objectUrlRef.current);
          objectUrlRef.current = null;
        }
      };

      await audio.play();
      setState("playing");
    } catch (err) {
      console.error("[TtsPlayer] TTS fetch failed:", err);
      setState("error");
      // Reset to idle after 2s so the user can retry
      setTimeout(() => setState("idle"), 2000);
    }
  }, [text, state, stopPlayback]);

  const isBusy = state === "loading";
  const isPlaying = state === "playing";
  const isError = state === "error";

  const sizeClasses =
    size === "sm" ? "h-8 px-3 text-xs" : "h-10 px-4 text-sm";

  return (
    <button
      type="button"
      onClick={handlePlay}
      disabled={isBusy}
      aria-label={isPlaying ? "Arrêter la narration" : label}
      title={isError ? "Échec de la synthèse audio — réessayer" : label}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-semibold transition-all duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        sizeClasses,
        isError
          ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
          : isPlaying
            ? "border-emerald-300 bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
            : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700",
        isBusy && "cursor-wait opacity-80",
        className
      )}
    >
      {isBusy ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : isPlaying ? (
        <Square className="h-3.5 w-3.5 fill-current" />
      ) : isError ? (
        <Volume2 className="h-3.5 w-3.5" />
      ) : (
        <Play className="h-3.5 w-3.5 fill-current" />
      )}
      <span className="hidden sm:inline">
        {isBusy
          ? "Génération…"
          : isPlaying
            ? "Arrêter"
            : isError
              ? "Réessayer"
              : label}
      </span>
    </button>
  );
}
