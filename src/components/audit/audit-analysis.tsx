"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Shield,
  BookOpen,
  AlertTriangle,
  CheckCircle2,
  Skull,
  AlertOctagon,
  CircleAlert,
  TrendingUp,
} from "lucide-react";
import { type Constat, type RiskSeverity } from "@/lib/audit-data";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { TtsPlayer } from "@/components/audit/tts-player";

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

const riskSeverityConfig: Record<
  RiskSeverity,
  { label: string; icon: typeof Skull; border: string; bg: string; dot: string; text: string }
> = {
  critical: {
    label: "Critique",
    icon: Skull,
    border: "border-l-rose-500",
    bg: "bg-rose-50/70",
    dot: "bg-rose-500",
    text: "text-rose-700",
  },
  high: {
    label: "Élevé",
    icon: AlertOctagon,
    border: "border-l-amber-500",
    bg: "bg-amber-50/70",
    dot: "bg-amber-500",
    text: "text-amber-700",
  },
  medium: {
    label: "Moyen",
    icon: CircleAlert,
    border: "border-l-slate-400",
    bg: "bg-slate-50",
    dot: "bg-slate-400",
    text: "text-slate-600",
  },
};

export function AuditAnalysis({ constats, revealed }: Props) {
  return (
    <section
      id="analyse"
      className="scroll-mt-20 border-t border-slate-200 bg-gradient-to-b from-slate-50 to-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <Badge className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-200">
            Analyse de l&apos;auditeur senior
          </Badge>
          <h2 className="mt-2 mb-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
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
                      "overflow-hidden rounded-2xl border bg-gradient-to-br to-white/95 shadow-sm backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:backdrop-blur-md",
                      cfg.border,
                      cfg.bg
                    )}
                  >
                    {/* Barre d'accent supérieure — couleur de sévérité */}
                    <div className={cn("h-1 w-full", cfg.accent)} />
                    {/* Bandeau d'en-tête */}
                    <div className="flex flex-col gap-3 border-b border-slate-200/70 bg-white/60 p-5 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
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
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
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
                        <TtsPlayer
                          text={`Constat ${c.code}. ${c.title}. ${c.summary}`}
                          label="Écouter"
                          size="sm"
                        />
                      </div>
                    </div>

                    <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-2 lg:gap-8">
                      {/* Résumé + Risques */}
                      <div className="lg:border-r lg:border-slate-200/80 lg:pr-8">
                        <div className="mb-3 flex items-center gap-2 rounded-md bg-slate-100/70 px-2.5 py-1.5">
                          <AlertTriangle className="h-4 w-4 text-slate-700" />
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                            Synthèse &amp; risques
                          </h4>
                        </div>
                        <p className="text-sm leading-relaxed text-slate-700">
                          {c.summary}
                        </p>

                        {c.fraudType && (
                          <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-700">
                              Type de fraude (classification ACFE)
                            </p>
                            <p className="mt-0.5 text-sm text-rose-900">
                              {c.fraudType}
                            </p>
                          </div>
                        )}

                        <ul className="mt-4 space-y-2">
                          {c.risks.map((r, i) => {
                            const rcfg = riskSeverityConfig[r.severity];
                            const RIcon = rcfg.icon;
                            return (
                              <motion.li
                                key={i}
                                initial={{ opacity: 0, x: -8 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.3, delay: i * 0.05 }}
                                className={cn(
                                  "rounded-r-lg border-l-4 p-3",
                                  rcfg.border,
                                  rcfg.bg
                                )}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex items-start gap-2">
                                    <RIcon className={cn("mt-0.5 h-4 w-4 shrink-0", rcfg.text)} />
                                    <p className="text-sm font-semibold text-slate-900">
                                      {r.label}
                                    </p>
                                  </div>
                                  <Badge
                                    variant="outline"
                                    className={cn(
                                      "shrink-0 border-current/20 text-[10px]",
                                      rcfg.text
                                    )}
                                  >
                                    {rcfg.label}
                                  </Badge>
                                </div>
                                <p className="mt-1 pl-6 text-xs leading-relaxed text-slate-700">
                                  {r.detail}
                                </p>
                              </motion.li>
                            );
                          })}
                        </ul>
                      </div>

                      {/* Recommandations */}
                      <div className="lg:pl-0">
                        <div className="mb-3 flex items-center gap-2 rounded-md bg-emerald-100/60 px-2.5 py-1.5">
                          <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                            Recommandations de contrôle
                          </h4>
                        </div>
                        <ol className="space-y-3">
                          {c.recommendations.map((rec, i) => (
                            <motion.li
                              key={i}
                              initial={{ opacity: 0, x: 10 }}
                              whileInView={{ opacity: 1, x: 0 }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.3, delay: i * 0.05 }}
                              className="group flex items-start gap-3 rounded-lg border border-emerald-100 bg-emerald-50/50 p-4 transition-all duration-200 hover:border-emerald-300 hover:bg-emerald-50 hover:shadow-sm"
                            >
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 font-mono text-[11px] font-bold text-white shadow-sm">
                                {i + 1}
                              </span>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold leading-relaxed text-slate-900">
                                  {rec.action}
                                </p>
                                {rec.detail && (
                                  <p className="mt-0.5 text-xs leading-relaxed text-slate-700">
                                    {rec.detail}
                                  </p>
                                )}
                              </div>
                            </motion.li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  </motion.article>
                );
              })}

              {/* Note pédagogique de clôture */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="flex items-start gap-3 rounded-2xl border border-slate-300 bg-white p-5"
              >
                <TrendingUp className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Leçon clé de l&apos;audit
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">
                    En tant qu&apos;auditeur financier, tu n&apos;audites pas seulement
                    les chiffres — tu audites le système qui les produit. Tes
                    dossiers comporteront toujours deux volets complémentaires :{" "}
                    <strong>ITGC</strong> (contrôles généraux IT — accès, changement,
                    exploitation) et <strong>Application Controls</strong> (SoD,
                    contrôles automatiques). Sans maîtrise de ces deux volets,
                    aucune assurance d&apos;audit raisonnable ne peut être émise.
                  </p>
                </div>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="locked"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="group rounded-2xl border-2 border-dashed border-slate-300 bg-gradient-to-br from-slate-50 to-white p-12 text-center transition-all duration-300 hover:border-slate-400 hover:shadow-lg hover:bg-gradient-to-br hover:from-slate-100 hover:to-white"
            >
              <motion.div
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400 group-hover:bg-slate-200 group-hover:text-slate-500 transition-colors"
              >
                <BookOpen className="h-6 w-6" />
              </motion.div>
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
