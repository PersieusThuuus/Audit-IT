"use client";

import { motion } from "framer-motion";
import { Lightbulb, Target, Flag, BookOpen } from "lucide-react";

const steps = [
  {
    icon: Target,
    title: "Observe",
    text: "Parcours les 10 logs ERP du 15 octobre 2023 comme un véritable journal d'activité extrait du SIEM.",
  },
  {
    icon: Flag,
    title: "Signale",
    text: "Clique sur les lignes que tu juges suspectes. 3 problèmes sont cachés dans ces logs — sauras-tu les repérer ?",
  },
  {
    icon: BookOpen,
    title: "Analyse",
    text: "Découvre ensuite l'analyse de l'auditeur senior : constats SoD, PAM, lien avec SOX/COSO, recommandations.",
  },
];

export function MissionBriefing() {
  return (
    <section className="border-b border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-2xl border border-amber-200/70 border-t-2 border-t-amber-300 bg-gradient-to-br from-amber-50/80 via-white/90 to-teal-50/20 backdrop-blur-sm p-5 shadow-lg shadow-amber-100/30 sm:p-6"
        >
          {/* Animated gradient shimmer that moves across the briefing card background */}
          <motion.div
            className="absolute inset-0 pointer-events-none z-0"
            animate={{
              background: [
                "linear-gradient(110deg, transparent 30%, rgba(245,158,11,0.04) 50%, transparent 70%)",
                "linear-gradient(110deg, transparent 30%, rgba(245,158,11,0.08) 50%, transparent 70%)",
                "linear-gradient(110deg, transparent 30%, rgba(245,158,11,0.04) 50%, transparent 70%)",
              ],
            }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            aria-hidden="true"
          />
          {/* Animated glow on the amber top border */}
          <motion.div
            className="absolute top-0 left-0 right-0 h-[2px] pointer-events-none z-10"
            animate={{
              boxShadow: [
                "0 0 4px rgba(245,158,11,0.3), 0 0 8px rgba(245,158,11,0.1)",
                "0 0 8px rgba(245,158,11,0.5), 0 0 16px rgba(245,158,11,0.2)",
                "0 0 4px rgba(245,158,11,0.3), 0 0 8px rgba(245,158,11,0.1)",
              ],
            }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            style={{ backgroundColor: "rgba(245,158,11,0.4)" }}
            aria-hidden="true"
          />

          <div className="flex items-start gap-3 relative z-10">
            <motion.div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Lightbulb className="h-5 w-5" />
            </motion.div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Briefing de mission
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Tu es <strong>auditeur junior</strong> sur la mission TechFinance Corp.
                On te confie l'extraction d'une journée d'activité ERP. À toi de
                détecter les anomalies avant de lire l'analyse finale.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-6 sm:grid-cols-3 relative z-10">
            {steps.map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                whileHover={{ scale: 1.01, y: -2 }}
                className="relative rounded-xl border border-slate-200 bg-gradient-to-br from-white to-slate-50/50 p-4 transition-all duration-200 hover:shadow-md hover:border-slate-300"
              >
                {/* Animated connecting arrows/lines between steps */}
                {i < steps.length - 1 && (
                  <motion.div
                    className="absolute -right-3 top-1/2 -translate-y-1/2 z-20 hidden sm:block"
                    aria-hidden="true"
                  >
                    {/* Dashed line with animated dashes flowing */}
                    <motion.svg
                      width="24"
                      height="40"
                      viewBox="0 0 24 40"
                      className="overflow-visible"
                    >
                      <motion.line
                        x1="0"
                        y1="20"
                        x2="24"
                        y2="20"
                        stroke="#d1d5db"
                        strokeWidth="2"
                        strokeDasharray="4 4"
                        animate={{ strokeDashoffset: [0, -8] }}
                        transition={{ duration: 0.6, repeat: Infinity, ease: "linear" }}
                      />
                      {/* Arrow head */}
                      <polygon points="20,16 24,20 20,24" fill="#d1d5db" />
                    </motion.svg>
                  </motion.div>
                )}

                <div className="flex items-center gap-3">
                  {/* Step number circle with pulsing ring animation */}
                  <motion.div
                    className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-2xl font-bold text-amber-700 animate-pulse-ring"
                    style={{ color: "rgb(180,83,9)" }}
                    whileHover={{ scale: 1.08 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    {i + 1}
                  </motion.div>
                  <div className="flex items-center gap-2 text-amber-700">
                    <motion.div
                      whileHover={{ rotate: 5, scale: 1.1 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <s.icon className="h-4 w-4" />
                    </motion.div>
                    <span className="text-base font-bold text-slate-900">
                      {s.title}
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-sm text-slate-700">{s.text}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
