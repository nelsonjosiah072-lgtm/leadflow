import { cn } from "@/lib/utils";
import type { AgentId, LeadStatus } from "@/data/types";
import { agentById } from "@/data/agents";

export function InitialsAvatar({ initials, color, className }: { initials: string; color: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white ring-2 ring-white", className)}
      style={{ backgroundColor: color }}
    >
      {initials}
    </span>
  );
}

export function AgentAvatar({ id, className }: { id: AgentId; className?: string }) {
  const a = agentById(id);
  return <InitialsAvatar initials={a.initials} color={a.color} className={className} />;
}

const STATUS_STYLES: Record<LeadStatus, string> = {
  New: "bg-blue-50 text-blue-700 ring-blue-200",
  Contacted: "bg-sky-50 text-sky-700 ring-sky-200",
  Qualified: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  Appointment: "bg-amber-50 text-amber-700 ring-amber-200",
  Converted: "bg-green-50 text-green-700 ring-green-200",
};

export function StatusBadge({ status, className, testId }: { status: LeadStatus; className?: string; testId?: string }) {
  return (
    <span
      data-testid={testId}
      className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset", STATUS_STYLES[status], className)}
    >
      <span className="size-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
}

export function IllustrativeTag({ children = "Illustrative demo data", className, inverted = false }: { children?: string; className?: string; inverted?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium tracking-wide",
        inverted ? "bg-white/10 text-slate-300 ring-1 ring-white/15" : "bg-slate-100 text-ink-muted ring-1 ring-line",
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", inverted ? "bg-slate-400" : "bg-slate-400")} />
      {children}
    </span>
  );
}
