"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Shield,
  BookOpen,
  AlertTriangle,
  CheckCircle2,
  Skull,
  ArrowRight,
} from "lucide-react";
import { type Constat } from "@/lib/audit-data";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Props {
  constats: Constat[];
  revealed: boolean;
}

const iconMap = {
  users: Users,
  shield: Shield,
  book: BookOpen,
};

const severityConfig = {
  critical: {
    border: "border-rose-200",
    bg: "from-rose-50/60",
    badge: "bg-rose-100 text-rose-700 border-rose-200",
    label: "Critique",
    icon: Skull,
    iconColor: "text-rose-600 bg-rose-100",
    accent: "bg-rose-500",
  },
  warning: {
    border: "border-amber-200",
    bg: "from-amber-50/60",
    badge: "bg-amber-100 text-amber-700 border-amber-200",
    label: "Significatif",
    icon: AlertTriangle,
    iconColor: "text-amber-600 bg-amber-100",
    accent: "bg-amber-500",
  },
  info: {
    border: "border-slate-200",
    bg: "from-slate-50",
    badge: "bg-slate-100 text-slate-600 border-slate-200",
    label: "Mineur",
    icon: CheckCircle2,
    iconColor: "text-slate-600 bg-slate-100",
    accent: "bg-slate-400",
  },
} as const;

export function AuditAnalysis({ constats, revealed }: Props) {
  return (
    <section
      id="analyse"
      className="scroll-mt-20 border-t border-slate-200 bg-slate-50"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <Badge className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-200">
            Analyse de l&apos;auditeur senior
          </Badge>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            Constats &amp; recommandations
          </h2>
          <p className="mt-2 text-slate-600">
            Trois constats structurent ce dossier : un conflit de séparation des
            tâches, un accès à privilège suspect, et le lien avec les normes SOX /
            COSO.
          </p>
        </div>

        <AnimatePresence mode="wait">
          {revealed ? (
            <motion.div
              key="revealed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {constats.map((c, idx) => {
                const Icon = iconMap[c.icon as keyof typeof iconMap];
                const cfg = severityConfig[c.severity];
                return (
                  <motion.article
                    key={c.id}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.5, delay: idx * 0.1 }}
                    className={cn(
                      "overflow-hidden rounded-2xl border bg-gradient-to-br to-white shadow-sm",
                      cfg.border,
                      cfg.bg
                    )}
                  >
                    {/* Bandeau d'en-tête */}
                    <div className="flex flex-col gap-3 border-b border-slate-200/70 bg-white/50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                      <div className="flex items-start gap-3">
                        <div
                          className={cn(
                            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                            cfg.iconColor
                          )}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-slate-400">
                              CONSTAT {c.code}
                            </span>
                            <Badge variant="outline" className={cn("border", cfg.badge)}>
                              {cfg.label}
                            </Badge>
                            <Badge variant="outline" className="border-slate-200 bg-white text-slate-600">
                              {c.framework}
                            </Badge>
                          </div>
                          <h3 className="mt-1 text-xl font-bold text-slate-900">
                            {c.title}
                          </h3>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="text-xs text-slate-500">Logs liés :</span>
                        {c.logIds.map((id) => (
                          <span
                            key={id}
                            className="flex h-6 w-6 items-center justify-center rounded border border-slate-200 bg-white font-mono text-[11px] font-bold text-slate-700"
                          >
                            #{id}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-2">
                      {/* Résumé + Risques */}
                      <div>
                        <h4 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-500">
                          <AlertTriangle className="h-4 w-4" />
                          Synthèse &amp; risques
                        </h4>
                        <p className="mt-2 text-sm text-slate-700">{c.summary}</p>

                        {c.fraudType && (
                          <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3">
                            <p className="text-xs font-semibold uppercase tracking-wider text-rose-700">
                              Type de fraude (classification ACFE)
                            </p>
                            <p className="mt-0.5 text-sm text-rose-900">
                              {c.fraudType}
                            </p>
                          </div>
                        )}

                        <ul className="mt-4 space-y-2.5">
                          {c.risks.map((r, i) => (
                            <li key={i} className="flex gap-2.5">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                              <div>
                                <p className="text-sm font-semibold text-slate-900">
                                  {r.label}
                                </p>
                                <p className="text-xs text-slate-600">{r.detail}</p>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Recommandations */}
                      <div>
                        <h4 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-emerald-700">
                          <CheckCircle2 className="h-4 w-4" />
                          Recommandations de contrôle
                        </h4>
                        <ul className="mt-3 space-y-2">
                          {c.recommendations.map((rec, i) => (
                            <motion.li
                              key={i}
                              initial={{ opacity: 0, x: 10 }}
                              whileInView={{ opacity: 1, x: 0 }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.3, delay: i * 0.05 }}
                              className="flex items-start gap-2.5 rounded-lg border border-emerald-100 bg-emerald-50/60 p-2.5"
                            >
                              <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                              <span className="text-sm text-slate-700">{rec}</span>
                            </motion.li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key="locked"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="rounded-2xl border-2 border-dashed border-slate-300 bg-white/60 p-12 text-center"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <BookOpen className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-700">
                Analyse verrouillée
              </h3>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                Termine d&apos;abord ton investigation sur les logs ci-dessus, puis
                révèle l&apos;analyse de l&apos;auditeur senior depuis le tableau de
                bord.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
