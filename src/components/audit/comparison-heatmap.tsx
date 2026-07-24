"use client";

import { motion } from "framer-motion";
import {
  Check,
  X,
  Minus,
  Target,
  Crosshair,
  Flame,
} from "lucide-react";
import { type ErpLog } from "@/lib/audit-data";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { AnimatedCounter } from "@/components/audit/scroll-utils";

interface Props {
  logs: ErpLog[];
  flaggedIds: number[];
  revealed: boolean;
  hintPenalty: number;
}

const expectedIds = [1, 2, 3, 4, 6, 7, 8];

const problemLabels: Record<string, string> = {
  sod: "SoD",
  pam: "PAM",
  override: "Override",
};

type CellStatus = "hit" | "miss" | "falsePositive" | "correctReject";

function getStatus(
  logId: number,
  flagged: boolean,
  expected: boolean
): CellStatus {
  if (flagged && expected) return "hit";
  if (!flagged && expected) return "miss";
  if (flagged && !expected) return "falsePositive";
  return "correctReject";
}

const statusConfig: Record<
  CellStatus,
  {
    label: string;
    icon: typeof Check;
    cell: string;
    text: string;
    badge: string;
  }
> = {
  hit: {
    label: "Détecté",
    icon: Check,
    cell: "bg-emerald-500 text-white",
    text: "text-emerald-700",
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
  },
  miss: {
    label: "Manqué",
    icon: X,
    cell: "bg-rose-500 text-white",
    text: "text-rose-700",
    badge: "bg-rose-100 text-rose-700 border-rose-200",
  },
  falsePositive: {
    label: "Faux positif",
    icon: Flame,
    cell: "bg-amber-400 text-white",
    text: "text-amber-700",
    badge: "bg-amber-100 text-amber-700 border-amber-200",
  },
  correctReject: {
    label: "Correctement ignoré",
    icon: Minus,
    cell: "bg-slate-100 text-slate-400",
    text: "text-slate-500",
    badge: "bg-slate-100 text-slate-600 border-slate-200",
  },
};

export function ComparisonHeatmap({ logs, flaggedIds, revealed, hintPenalty }: Props) {
  if (!revealed) return null;

  // Stats agrégées
  const stats = logs.reduce(
    (acc, log) => {
      const expected = expectedIds.includes(log.id);
      const flagged = flaggedIds.includes(log.id);
      const status = getStatus(log.id, flagged, expected);
      acc[status]++;
      return acc;
    },
    {
      hit: 0,
      miss: 0,
      falsePositive: 0,
      correctReject: 0,
    } as Record<CellStatus, number>
  );

  const totalExpected = expectedIds.length;
  const recall = totalExpected > 0 ? Math.round((stats.hit / totalExpected) * 100) : 0;
  const rawPrecision =
    stats.hit + stats.falsePositive > 0
      ? Math.round((stats.hit / (stats.hit + stats.falsePositive)) * 100)
      : 0;
  const precision = Math.max(0, rawPrecision - hintPenalty);

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="scroll-mt-20 border-t border-slate-200 bg-gradient-to-b from-slate-50 to-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <Badge className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-200">
            <Crosshair className="mr-1 h-3 w-3" />
            Comparaison
          </Badge>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            Ton investigation vs. l&apos;attendu
          </h2>
          <p className="mt-2 text-slate-600">
            Vue détaillée log par log : ce que tu as signalé, ce que l&apos;auditeur
            attendait, et le verdict. Un excellent moyen de calibrer ton œil
            d&apos;auditeur.
          </p>
        </div>

        {/* Metrics recap */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MetricCard
            label="Rappel (sensibilité)"
            value={`${recall}%`}
            sub={`${stats.hit}/${totalExpected} anomalies trouvées`}
            color="emerald"
            icon={Target}
          />
          <MetricCard
            label="Précision"
            value={`${precision}%`}
            sub={`${stats.hit} justes / ${stats.hit + stats.falsePositive} signalés${hintPenalty > 0 ? ` (-${hintPenalty}% indices)` : ""}`}
            color="emerald"
            icon={Crosshair}
          />
          <MetricCard
            label="Faux positifs"
            value={stats.falsePositive.toString()}
            sub="logs sains signalés"
            color="amber"
            icon={Flame}
          />
          <MetricCard
            label="Anomalies manquées"
            value={stats.miss.toString()}
            sub="à revoir"
            color="rose"
            icon={X}
          />
        </div>

        {/* Heatmap table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 backdrop-blur-sm shadow-md shadow-slate-100/40">
          <div className="grid grid-cols-[60px_70px_1fr_1fr_140px] gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <div>#</div>
            <div>Heure</div>
            <div>Événement</div>
            <div>Ton verdict</div>
            <div className="text-right">Statut</div>
          </div>
          <div className="divide-y divide-slate-100">
            {logs.map((log, i) => {
              const expected = expectedIds.includes(log.id);
              const flagged = flaggedIds.includes(log.id);
              const status = getStatus(log.id, flagged, expected);
              const cfg = statusConfig[status];
              const SIcon = cfg.icon;
              return (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.04 }}
                  className={cn(
                    "grid grid-cols-[60px_70px_1fr_1fr_140px] items-center gap-2 px-4 py-2.5 transition-colors",
                    status === "miss" && "bg-rose-50/40",
                    status === "falsePositive" && "bg-amber-50/40"
                  )}
                >
                  <div className="font-mono text-xs text-slate-500">
                    #{log.id.toString().padStart(2, "0")}
                  </div>
                  <div className="font-mono text-xs font-semibold text-slate-700">
                    {log.time}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm text-slate-800">
                      <span className="font-semibold">{log.user}</span>
                      <span className="text-slate-500"> · </span>
                      {log.action}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "flex h-6 w-6 items-center justify-center rounded text-[10px] font-bold",
                        flagged
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-400"
                      )}
                      title={flagged ? "Signalé par toi" : "Non signalé"}
                    >
                      {flagged ? "🚩" : "—"}
                    </span>
                    <span className="text-xs text-slate-400">
                      {flagged ? "Tu as signalé" : "Tu as ignoré"}
                    </span>
                  </div>
                  <div className="flex items-center justify-end gap-1.5">
                    {log.problem && (
                      <Badge
                        variant="outline"
                        className="border-slate-200 bg-white text-[10px] text-slate-500"
                      >
                        {problemLabels[log.problem]}
                      </Badge>
                    )}
                    <Badge
                      variant="outline"
                      className={cn("border", cfg.badge)}
                    >
                      <SIcon className="mr-1 h-3 w-3" />
                      {cfg.label}
                    </Badge>
                  </div>
                </motion.div>
              );
            })}
          </div>
          <div className="border-t border-slate-200 bg-slate-50/60 px-4 py-2.5 text-xs text-slate-500">
            <span className="font-semibold">Lecture :</span> 🚩 = tu as signalé ·
            les badges <span className="text-emerald-700">Détecté</span> /{" "}
            <span className="text-rose-700">Manqué</span> /{" "}
            <span className="text-amber-700">Faux positif</span> indiquent la
            qualité de ton investigation par rapport à l&apos;attendu auditeur.
          </div>
        </div>

        {/* Pedagogical feedback */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="mt-6 rounded-2xl border border-slate-300/80 bg-white/90 backdrop-blur-sm p-5 shadow-md shadow-slate-100/30"
        >
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Target className="h-4 w-4 text-emerald-600" />
            Feedback pédagogique
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <FeedbackCard
              title="Si ton rappel est bas"
              body="Tu manques des anomalies critiques. Revois les patterns : connexions hors heures, IP inhabituelles, cumul de tâches par un même utilisateur."
              tone="rose"
            />
            <FeedbackCard
              title="Si ta précision est basse"
              body="Tu signales trop de faux positifs. Affine : un log « info » n'est pas forcément une anomalie — cherche le scénario frauduleux derrière."
              tone="amber"
            />
            <FeedbackCard
              title="Si tu as tout bon"
              body="Excellent œil d'auditeur ! Tu es prêt à passer aux cycles plus complexes (revenus, inventaire, clôture)."
              tone="emerald"
            />
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}

function MetricCard({
  label,
  value,
  sub,
  color,
  icon: Icon,
}: {
  label: string;
  value: string;
  sub: string;
  color: "emerald" | "amber" | "rose";
  icon: typeof Target;
}) {
  const colorMap = {
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-700",
    amber: "border-amber-200 bg-amber-50 text-amber-700",
    rose: "border-rose-200 bg-rose-50 text-rose-700",
  };
  return (
    <div className={cn("rounded-xl border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md", colorMap[color])}>
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider opacity-80">
          {label}
        </span>
        <Icon className="h-4 w-4 opacity-70" />
      </div>
      <p className="mt-1 text-2xl font-bold tabular-nums">
        <AnimatedCounter value={parseInt(value) || 0} className="tabular-nums" />
        {value.endsWith('%') ? '%' : ''}
      </p>
      <p className="mt-0.5 text-[11px] opacity-80">{sub}</p>
    </div>
  );
}

function FeedbackCard({
  title,
  body,
  tone,
}: {
  title: string;
  body: string;
  tone: "rose" | "amber" | "emerald";
}) {
  const toneMap = {
    rose: "border-rose-200 bg-rose-50/60",
    amber: "border-amber-200 bg-amber-50/60",
    emerald: "border-emerald-200 bg-emerald-50/60",
  };
  return (
    <div className={cn("rounded-lg border p-3", toneMap[tone])}>
      <p className="text-xs font-bold text-slate-900">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-slate-600">{body}</p>
    </div>
  );
}
