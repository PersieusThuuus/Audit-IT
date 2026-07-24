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
          className="rounded-2xl border border-amber-200/70 border-t-2 border-t-amber-300 bg-gradient-to-br from-amber-50 via-white to-teal-50/20 p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
              <Lightbulb className="h-5 w-5" />
            </div>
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

          <div className="mt-5 grid gap-6 sm:grid-cols-3">
            {steps.map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="rounded-xl border border-slate-200 bg-gradient-to-br from-white to-slate-50/50 p-4 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 hover:border-slate-300"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-2xl font-bold text-amber-700">
                    {i + 1}
                  </div>
                  <div className="flex items-center gap-2 text-amber-700">
                    <s.icon className="h-4 w-4" />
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
