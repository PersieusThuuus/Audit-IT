"use client";

import { useEffect, useState } from "react";
import { Keyboard, Lightbulb, MousePointerClick } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface KeyboardShortcutsHelpProps {
  /** When true, the investigation is over — "before-reveal" shortcuts become
   *  unavailable, "after-reveal" ones (e.g. Print) become available, and the
   *  floating trigger button is hidden to reduce clutter. */
  revealed: boolean;
}

type Availability = "before-reveal" | "after-reveal" | "always";

interface ShortcutEntry {
  keys: string;
  action: string;
  availability: Availability;
}

const SHORTCUTS: readonly ShortcutEntry[] = [
  {
    keys: "1 – 0",
    action: "Signaler/annuler le signalement du log correspondant (#01–#10)",
    availability: "before-reveal",
  },
  {
    keys: "?",
    action: "Ouvrir cette aide",
    availability: "always",
  },
  {
    keys: "Échap",
    action: "Fermer la boîte de dialogue ouverte",
    availability: "always",
  },
  {
    keys: "R",
    action: "Révéler l'analyse de l'auditeur (raccourci pour le bouton principal)",
    availability: "before-reveal",
  },
  {
    keys: "T",
    action: "Activer/désactiver le mode chronométré",
    availability: "before-reveal",
  },
  {
    keys: "I",
    action: "Utiliser un indice",
    availability: "before-reveal",
  },
  {
    keys: "E",
    action: "Exporter le rapport d'audit (JSON)",
    availability: "always",
  },
  {
    keys: "P",
    action: "Imprimer le rapport",
    availability: "after-reveal",
  },
] as const;

function isShortcutDisabled(
  availability: Availability,
  revealed: boolean
): boolean {
  if (availability === "before-reveal") return revealed;
  if (availability === "after-reveal") return !revealed;
  return false;
}

/**
 * KeyboardShortcutsHelp
 *
 * A polished, pedagogical dialog documenting every keyboard shortcut available
 * in the Audit Lab simulation. Triggered either by pressing `?` (Shift+/) from
 * anywhere on the page, or by clicking the small floating "Raccourcis" button
 * anchored to the bottom-left (hidden on mobile and after the investigation is
 * revealed).
 *
 * The page already owns the keydown handlers for `1`-`0` and `Escape`; this
 * component intentionally only listens for `?` to avoid duplicate handlers.
 */
export function KeyboardShortcutsHelp({ revealed }: KeyboardShortcutsHelpProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleQuestionMark = (e: KeyboardEvent) => {
      // `?` is produced with Shift + `/`. Ignore when a modifier (Ctrl/Meta/Alt)
      // is held so we don't hijack browser shortcuts, and skip when the user is
      // typing into a form field (e.g. the logs search box).
      if (e.key !== "?" || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          target.isContentEditable
        ) {
          return;
        }
      }
      e.preventDefault();
      setOpen(true);
    };

    window.addEventListener("keydown", handleQuestionMark);
    return () => window.removeEventListener("keydown", handleQuestionMark);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!revealed && (
        <DialogTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Ouvrir l'aide des raccourcis clavier"
            aria-keyshortcuts="?"
            className={cn(
              "no-print fixed bottom-4 left-4 z-30 hidden h-9 items-center gap-1.5 rounded-full border border-slate-200 bg-white/90 px-3 text-xs font-medium text-slate-600 shadow-md backdrop-blur-sm transition-colors hover:bg-white hover:text-slate-900 sm:flex"
            )}
          >
            <Keyboard
              className="size-3.5 text-emerald-600"
              aria-hidden="true"
            />
            <span>Raccourcis</span>
            <kbd
              className="ml-1 rounded border border-slate-300 bg-slate-50 px-1 py-px font-mono text-[10px] leading-none text-slate-500 shadow-sm"
            >
              ?
            </kbd>
          </Button>
        </DialogTrigger>
      )}

      <DialogContent
        className={cn(
          "max-w-[calc(100%-2rem)] gap-0 sm:max-w-md"
        )}
        aria-describedby="keyboard-shortcuts-help-desc"
      >
        <DialogHeader className="gap-2">
          <DialogTitle className="flex items-center gap-2 text-slate-900">
            <span
              className="flex size-7 items-center justify-center rounded-md bg-emerald-50 text-emerald-600"
              aria-hidden="true"
            >
              <Keyboard className="size-4" />
            </span>
            Raccourcis clavier
          </DialogTitle>
          <DialogDescription id="keyboard-shortcuts-help-desc">
            Accélère ton investigation avec ces raccourcis.
          </DialogDescription>
        </DialogHeader>

        <ul
          role="list"
          className="mt-1 flex flex-col divide-y divide-slate-100"
        >
          {SHORTCUTS.map((entry) => {
            const disabled = isShortcutDisabled(entry.availability, revealed);
            return (
              <li
                key={entry.keys}
                className={cn(
                  "flex items-center gap-3 px-1 py-2 transition-colors",
                  disabled && "opacity-50"
                )}
              >
                <kbd
                  className={cn(
                    "shrink-0 rounded-md border border-slate-300 bg-slate-50 px-2 py-1 text-center font-mono text-sm shadow-sm text-slate-700",
                    "min-w-[2.5rem]"
                  )}
                >
                  {entry.keys}
                </kbd>
                <span className="flex-1 text-sm text-slate-700">
                  {entry.action}
                </span>
                {disabled && (
                  <Badge
                    variant="outline"
                    className={cn(
                      "shrink-0 border-slate-300 bg-slate-100 text-[10px] font-semibold uppercase tracking-wide text-slate-500"
                    )}
                  >
                    Indisponible
                  </Badge>
                )}
              </li>
            );
          })}
        </ul>

        <DialogFooter className="mt-2 flex-col items-start gap-2 sm:justify-start">
          <p className="flex items-start gap-1.5 text-xs text-slate-500">
            <Lightbulb
              className="mt-0.5 size-3.5 shrink-0 text-amber-500"
              aria-hidden="true"
            />
            <span>
              Astuce : garde cette fenêtre ouverte pendant que tu parcours les
              logs.
            </span>
          </p>
          <p className="flex items-start gap-1.5 text-xs text-slate-400">
            <MousePointerClick
              className="mt-0.5 size-3.5 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <span>
              Tous les raccourcis ont aussi un bouton équivalent à la souris.
            </span>
          </p>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
