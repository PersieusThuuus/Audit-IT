"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  HelpCircle,
  Moon,
  Globe,
  Shield,
  Users,
  LockOpen,
  Wallet,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Tip {
  icon: typeof Moon;
  title: string;
  description: string;
  accentColor: string;
  accentBg: string;
}

const tips: Tip[] = [
  {
    icon: Moon,
    title: "Accès hors heures",
    description:
      "Les connexions en dehors des heures de bureau (nuit, week-end) sont souvent un indicateur d'activité suspecte. Un auditeur doit vérifier si ces accès étaient justifiés et autorisés, ou s'ils révèlent un usage abusif de comptes privilégiés.",
    accentColor: "text-amber-600",
    accentBg: "bg-amber-50",
  },
  {
    icon: Globe,
    title: "Adresses IP suspectes",
    description:
      "Une connexion depuis une IP externe (hors réseau interne) sur un module sensible est un signal d'alerte. Comparez les IP avec les plages habituelles de chaque département — une IP inconnue peut indiquer une intrusion ou un contournement des restrictions réseau.",
    accentColor: "text-rose-600",
    accentBg: "bg-rose-50",
  },
  {
    icon: Shield,
    title: "Modifications de droits / rôles",
    description:
      "Les changements de permissions — surtout l'ajout de rôles privilégiés — doivent toujours être documentés et validés par un approbateur. Vérifiez que chaque modification suit un processus formel (Maker-Checker) et qu'elle n'introduit pas de conflit SoD.",
    accentColor: "text-emerald-600",
    accentBg: "bg-emerald-50",
  },
  {
    icon: Users,
    title: "Tâches incompatibles par un même utilisateur",
    description:
      "La séparation des tâches (SoD) exige que certaines fonctions ne soient jamais cumulées par la même personne. Cherchez les séquences où un utilisateur effectue plusieurs étapes d'un même processus (ex : créer + saisir + payer) — c'est le schéma classique de fraude.",
    accentColor: "text-amber-600",
    accentBg: "bg-amber-50",
  },
  {
    icon: LockOpen,
    title: "Contournements de contrôles",
    description:
      "Un contrôle automatique qui fonctionne puis est neutralisé manuellement (override) est un signal critique. Cherchez les contournements de seuils, les validations forcées, les déblocages sans justification — ils transforment une simple deficiency en material weakness potentielle.",
    accentColor: "text-fuchsia-600",
    accentBg: "bg-fuchsia-50",
  },
  {
    icon: Wallet,
    title: "Patterns de paiement inhabituels",
    description:
      "Un fournisseur créé le même jour qu'une facture et d'un paiement est un pattern de ghost vendor. Regardez aussi les montants juste sous les seuils de contrôle, les RIB modifiés sans validation, et les paiements urgents non conformes au cycle normal.",
    accentColor: "text-rose-600",
    accentBg: "bg-rose-50",
  },
];

export function AuditGuide() {
  const [open, setOpen] = useState(false);
  const [currentTip, setCurrentTip] = useState(0);

  const nextTip = useCallback(() => {
    setCurrentTip((i) => (i + 1) % tips.length);
  }, []);

  const prevTip = useCallback(() => {
    setCurrentTip((i) => (i - 1 + tips.length) % tips.length);
  }, []);

  const tip = tips[currentTip];

  return (
    <>
      {/* Floating help button */}
      <motion.button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 transition-colors"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 1.5 }}
        aria-label="Guide d'audit"
      >
        <HelpCircle className="h-6 w-6" />
      </motion.button>

      {/* Slide-out panel */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 bg-black"
              onClick={() => setOpen(false)}
            />

            {/* Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 z-50 h-full w-full max-w-sm overflow-y-auto bg-white shadow-2xl"
            >
              {/* Header */}
              <div className="sticky top-0 z-10 bg-slate-900 px-4 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="h-5 w-5 text-emerald-400" />
                    <h2 className="text-lg font-bold text-white">
                      Guide de l&apos;auditeur
                    </h2>
                  </div>
                  <button
                    onClick={() => setOpen(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
                    aria-label="Fermer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Astuces pour identifier les patterns suspects dans les logs
                  d&apos;audit — sans révéler les réponses.
                </p>
              </div>

              {/* Tip counter */}
              <div className="px-4 pt-4 pb-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">
                    Astuce {currentTip + 1} / {tips.length}
                  </span>
                  <div className="flex gap-1">
                    {tips.map((_, i) => (
                      <motion.div
                        key={i}
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          i === currentTip
                            ? "bg-emerald-500"
                            : i < currentTip
                            ? "bg-emerald-300"
                            : "bg-slate-300"
                        )}
                        animate={{
                          scale: i === currentTip ? 1.2 : 1,
                        }}
                        transition={{ duration: 0.2 }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Current tip card */}
              <div className="px-4 pb-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentTip}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30 }}
                    transition={{ duration: 0.3 }}
                    className={cn(
                      "rounded-xl border-2 p-6",
                      tip.accentBg,
                      tip.accentColor.includes("amber") && "border-amber-300",
                      tip.accentColor.includes("rose") && "border-rose-300",
                      tip.accentColor.includes("emerald") && "border-emerald-300",
                      tip.accentColor.includes("fuchsia") && "border-fuchsia-300"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{
                          type: "spring",
                          stiffness: 200,
                          delay: 0.1,
                        }}
                        className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-lg",
                          tip.accentBg,
                          tip.accentColor
                        )}
                      >
                        <tip.icon className="h-5 w-5" />
                      </motion.div>
                      <h3 className={cn("text-base font-bold", tip.accentColor)}>
                        {tip.title}
                      </h3>
                    </div>
                    <motion.p
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.15 }}
                      className="mt-4 text-sm leading-relaxed text-slate-700"
                    >
                      {tip.description}
                    </motion.p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Navigation buttons */}
              <div className="sticky bottom-0 bg-white border-t border-slate-200 px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <motion.button
                    onClick={prevTip}
                    disabled={currentTip === 0}
                    className={cn(
                      "flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      currentTip === 0
                        ? "text-slate-400 bg-slate-100 cursor-not-allowed"
                        : "text-amber-700 bg-amber-50 hover:bg-amber-100"
                    )}
                    whileHover={currentTip > 0 ? { scale: 1.05 } : {}}
                    whileTap={currentTip > 0 ? { scale: 0.95 } : {}}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Précédent
                  </motion.button>

                  <span className="text-xs font-mono text-slate-400">
                    {currentTip + 1}/{tips.length}
                  </span>

                  <motion.button
                    onClick={currentTip === tips.length - 1 ? () => setOpen(false) : nextTip}
                    className={cn(
                      "flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      currentTip === tips.length - 1
                        ? "text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
                        : "text-amber-700 bg-amber-50 hover:bg-amber-100"
                    )}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {currentTip === tips.length - 1 ? "Terminé" : "Suivant"}
                    {currentTip < tips.length - 1 && (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
