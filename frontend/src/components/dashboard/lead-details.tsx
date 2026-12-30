import { useState } from "react";
import type { ReactNode } from "react";
import { Clock3, Mail, Phone, X } from "lucide-react";
import { format } from "date-fns";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AGENTS } from "@/data/agents";
import { STATUSES } from "@/data/types";
import type { AgentId, Lead, LeadStatus } from "@/data/types";
import type { LeadEdits } from "@/lib/dashboard-store";
import { selectClass } from "./leads-table";

export function LeadDetails({ lead, onClose, onSave, guidance, guidedStep }: { lead: Lead; onClose: () => void; onSave: (id: string, edits: LeadEdits) => void; guidance?: ReactNode; guidedStep?: number }) {
  const [draft, setDraft] = useState<LeadEdits>({ status: lead.status, agentId: lead.agentId, notes: lead.notes, nextFollowUp: lead.nextFollowUp });
  return <Sheet open onOpenChange={(open) => { if (!open) onClose(); }}><SheetContent showCloseButton={false} className="w-full! max-w-full gap-0 overflow-y-auto p-0 sm:max-w-[510px]!" data-testid="lead-detail-sheet">
    <div className="border-b border-line p-6"><div className="mb-4 flex items-center justify-between"><span className="text-xs font-medium tracking-wider text-ink-muted" data-testid="lead-detail-id">{lead.id} · FICTIONAL PROSPECT</span><Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close lead details" data-testid="lead-detail-close"><X className="size-4" /></Button></div><SheetTitle className="text-2xl font-semibold" data-testid="lead-detail-name">{lead.name}</SheetTitle><SheetDescription className="mt-2" data-testid="lead-detail-interest">{lead.interest}</SheetDescription><div className="mt-5 space-y-2 text-sm text-ink-muted"><p className="flex items-center gap-2 break-all" data-testid="lead-detail-email"><Mail className="size-4 shrink-0" />{lead.email}</p><p className="flex items-center gap-2" data-testid="lead-detail-phone"><Phone className="size-4" />{lead.phone}</p></div><div className="mt-4 flex flex-wrap gap-2" data-testid="lead-detail-tags">{[lead.source, ...lead.tags].map((tag) => <span key={tag} className="rounded-md bg-slate-100 px-2 py-1 text-xs" data-testid={`lead-tag-${tag.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>{tag}</span>)}</div></div>
    {guidance}
    <form onSubmit={(e) => { e.preventDefault(); onSave(lead.id, draft); onClose(); }} className="space-y-5 p-6" data-guided-step={guidedStep} data-guided-agent-changed={draft.agentId !== lead.agentId} data-guided-note-changed={!!draft.notes.trim() && draft.notes.trim() !== lead.notes.trim()} data-testid="lead-detail-form">
      <div className="grid gap-4 sm:grid-cols-2"><div className="grid min-w-0 gap-2"><Label htmlFor="detail-status" data-testid="detail-status-label">Lead status</Label><select id="detail-status" value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as LeadStatus })} className={`${selectClass} min-w-0 w-full`} data-testid="lead-detail-status">{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></div><div className="grid min-w-0 gap-2"><Label htmlFor="detail-agent" data-testid="detail-agent-label">Assigned agent</Label><select id="detail-agent" value={draft.agentId} onChange={(e) => setDraft({ ...draft, agentId: e.target.value as AgentId })} className={`${selectClass} min-w-0 w-full`} data-testid="lead-detail-agent">{AGENTS.map((agent) => <option key={agent.id} value={agent.id}>{agent.name}</option>)}</select></div></div>
      <div className="grid gap-2"><Label htmlFor="detail-followup" data-testid="detail-followup-label">Next follow-up</Label><Input type="date" id="detail-followup" value={draft.nextFollowUp} onChange={(e) => setDraft({ ...draft, nextFollowUp: e.target.value })} data-testid="lead-detail-followup" /><p className="text-xs text-ink-muted" data-testid="lead-followup-help">Updates your local task list. Clearing the date removes this prospect's pending tasks.</p></div>
      <div className="grid gap-2"><Label htmlFor="detail-notes" data-testid="detail-notes-label">Contact notes</Label><Textarea id="detail-notes" rows={5} maxLength={5000} value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} className="resize-y bg-white" data-testid="lead-detail-notes" /></div>
      <div className="flex gap-3"><Button type="submit" className="flex-1 bg-brand text-white hover:bg-brand-strong" data-testid="lead-detail-save">Save changes</Button><Button type="button" variant="outline" onClick={onClose} data-testid="lead-detail-cancel">Cancel</Button></div>
    </form>
    <section className="border-t border-line p-6" data-testid="lead-detail-timeline"><h3 className="mb-5 flex items-center gap-2 text-sm font-semibold" data-testid="lead-timeline-heading"><Clock3 className="size-4 text-ink-muted" />Activity timeline</h3><ol className="space-y-5 border-l border-line pl-5">{lead.timeline.map((event) => <li key={event.id} className="relative" data-testid={`lead-event-${event.id.toLowerCase()}`}><span className="absolute top-1.5 -left-[25px] size-2 rounded-full bg-blue-400 ring-4 ring-white" /><p className="text-sm">{event.text}</p><time className="mt-1 block text-xs text-ink-muted">{format(new Date(event.at), "MMM d, yyyy · h:mm a")}</time></li>)}</ol></section>
  </SheetContent></Sheet>;
}