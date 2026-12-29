import { AgentAvatar } from "@/components/shared/badges";
import { agentById } from "@/data/agents";
import { STAGE_COLORS } from "@/data/dashboard-stats";
import { STATUSES } from "@/data/types";
import type { Lead, LeadStatus } from "@/data/types";
import { selectClass } from "./leads-table";

export function Pipeline({ leads, onOpen, onMove, guidedLeadId }: { leads: Lead[]; onOpen: (id: string) => void; onMove: (lead: Lead, stage: LeadStatus) => void; guidedLeadId?: string }) {
  return <section className="overflow-x-auto pb-4" data-testid="pipeline-view">
    <p className="mb-4 text-xs text-ink-muted" data-testid="pipeline-sample-note">15 editable sample prospects. Change a stage below or open a contact to see the details.</p>
    <div className="grid min-w-[1100px] grid-cols-5 gap-4">{STATUSES.map((status) => <div key={status} className="rounded-xl border border-line bg-slate-100/60 p-3" data-testid={`pipeline-column-${status.toLowerCase()}`}>
      <h2 className="mb-4 flex items-center gap-2 px-1 text-xs font-semibold" data-testid={`pipeline-title-${status.toLowerCase()}`}><span className="size-2 rounded-full" style={{ backgroundColor: STAGE_COLORS[status] }} />{status}<span className="ml-auto rounded bg-white px-2 py-1 text-ink-muted">{leads.filter((lead) => lead.status === status).length}</span></h2>
      <div className="space-y-3">{leads.filter((lead) => lead.status === status).map((lead) => <article key={lead.id} className="rounded-lg border border-line bg-white p-4 shadow-card" data-testid={`pipeline-card-${lead.id.toLowerCase()}`}>
        <span className="text-[10px] text-ink-muted" data-testid={`pipeline-source-${lead.id.toLowerCase()}`}>{lead.source}</span><button onClick={() => onOpen(lead.id)} className="mt-2 block text-left text-sm font-semibold text-navy hover:text-brand" data-testid={`pipeline-open-${lead.id.toLowerCase()}`}>{lead.name}</button>
        <p className="mt-2 min-h-10 text-xs leading-relaxed text-ink-muted" data-testid={`pipeline-interest-${lead.id.toLowerCase()}`}>{lead.interest}</p>
        <div className="my-4 flex items-center gap-2 text-[10px]" data-testid={`pipeline-agent-${lead.id.toLowerCase()}`}><AgentAvatar id={lead.agentId} className="size-5 text-[8px]" />{agentById(lead.agentId).name}</div>
        <select className={`${selectClass} h-8! w-full px-2! text-xs!`} aria-label={`Stage for ${lead.name}`} value={lead.status} onChange={(e) => onMove(lead, e.target.value as LeadStatus)} data-tour-highlight={guidedLeadId === lead.id} data-testid={`pipeline-move-${lead.id.toLowerCase()}`}>{STATUSES.map((stage) => <option key={stage}>{stage}</option>)}</select>
      </article>)}</div>
    </div>)}</div>
  </section>;
}