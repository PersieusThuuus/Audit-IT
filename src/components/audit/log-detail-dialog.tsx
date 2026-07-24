"use client";

import { ErpLog } from "@/lib/audit-data";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Clock,
  User,
  Building,
  Activity,
  Globe,
  Moon,
  AlertTriangle,
  ShieldAlert,
  AlertOctagon,
  FileSearch,
} from "lucide-react";
import { cn } from "@/lib/utils";

const problemLabels: Record<string, { short: string; color: string }> = {
  sod: { short: "SoD", color: "bg-amber-100 text-amber-700 border-amber-200" },
  pam: { short: "PAM", color: "bg-rose-100 text-rose-700 border-rose-200" },
  override: { short: "Override", color: "bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200" },
};

const severityBadge: Record<string, { label: string; color: string }> = {
  info: { label: "Information", color: "bg-slate-100 text-slate-600 border-slate-200" },
  warning: { label: "À surveiller", color: "bg-amber-100 text-amber-700 border-amber-200" },
  critical: { label: "Critique", color: "bg-rose-100 text-rose-700 border-rose-200" },
};

interface Props {
  log: ErpLog | null;
  open: boolean;
  onClose: () => void;
  revealed: boolean;
}

export function LogDetailDialog({ log, open, onClose, revealed }: Props) {
  if (!log) return null;

  const sev = severityBadge[log.severity];
  const prob = log.problem ? problemLabels[log.problem] : null;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="font-mono text-sm text-slate-400">
              #{log.id.toString().padStart(2, "0")}
            </span>
            <span className="text-base">Log #{log.id} — {log.time}</span>
            <Badge variant="outline" className={cn("border", sev.color)}>
              {sev.label}
            </Badge>
            {prob && (
              <Badge variant="outline" className={cn("border", prob.color)}>
                {prob.short}
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Détails complets de l&apos;entrée #{log.id} du journal d&apos;activité ERP.
          </DialogDescription>
        </DialogHeader>

        {/* Structured details */}
        <div className="space-y-3">
          <DetailRow icon={Clock} label="Heure" value={log.time} accent={log.afterHours}>
            {log.afterHours && (
              <Badge className="bg-purple-100 text-purple-700 border-purple-200 ml-2">
                <Moon className="mr-1 h-2.5 w-2.5" />
                Hors heures
              </Badge>
            )}
          </DetailRow>
          <DetailRow icon={User} label="Utilisateur" value={log.user} />
          <DetailRow icon={Building} label="Département" value={log.department} />
          <DetailRow icon={Activity} label="Module ERP" value={log.module} />
          <DetailRow icon={Globe} label="Adresse IP" value={log.ip} accent={log.ipSuspicious}>
            {log.ipSuspicious && (
              <Badge className="bg-rose-100 text-rose-700 border-rose-200 ml-2">
                <AlertTriangle className="mr-1 h-2.5 w-2.5" />
                IP inhabituelle
              </Badge>
            )}
          </DetailRow>

          <Separator />

          <div>
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <FileSearch className="h-3.5 w-3.5" />
              Action effectuée
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate-800">
              {log.action}
            </p>
          </div>

          {/* Auditor's note — only shown after reveal */}
          {revealed && log.auditorNote && (
            <>
              <Separator />
              <div className={cn(
                "rounded-lg border-l-4 p-3",
                log.severity === "critical" && "border-l-rose-500 bg-rose-50/60",
                log.severity === "warning" && "border-l-amber-500 bg-amber-50/60",
                log.severity === "info" && "border-l-slate-300 bg-slate-50"
              )}>
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {log.severity === "critical" ? (
                    <ShieldAlert className="h-3.5 w-3.5 text-rose-600" />
                  ) : log.severity === "warning" ? (
                    <AlertOctagon className="h-3.5 w-3.5 text-amber-600" />
                  ) : (
                    <FileSearch className="h-3.5 w-3.5 text-slate-400" />
                  )}
                  Note de l&apos;auditeur senior
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">
                  {log.auditorNote}
                </p>
              </div>
            </>
          )}

          {!revealed && (
            <p className="text-xs italic text-slate-400 text-center">
              Révèle l&apos;analyse pour voir la note de l&apos;auditeur senior sur ce log.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
  accent,
  children,
}: {
  icon: typeof Clock;
  label: string;
  value: string;
  accent?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <Icon className={cn("h-4 w-4 shrink-0", accent ? "text-rose-500" : "text-slate-400")} />
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className={cn(
          "text-sm font-medium",
          accent ? "font-bold text-rose-700" : "text-slate-700"
        )}>
          {value}
        </span>
        {children}
      </div>
    </div>
  );
}
