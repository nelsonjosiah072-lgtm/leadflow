import { useState } from "react";
import { CalendarClock, CheckCheck, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { selectClass } from "./leads-table";
import type { ContactLogCreate, LiveLead, NextContactUpdate, SchedulerStatus } from "@/data/live-types";
import { LEAD_SCORE_STYLES } from "@/data/live-types";

export function ContactFirst({ leads, scheduler, onLog, onEdit, onSchedule, onGuide }: { leads: LiveLead[]; scheduler: SchedulerStatus; onLog: (lead: LiveLead) => void; onEdit: (lead: LiveLead | "new") => void; onSchedule: (lead: LiveLead) => void; onGuide: (id: string) => void }) {
  const [limit, setLimit] = useState(10);
  const candidates = leads.filter((lead) => lead.contact_priority.urgency !== "excluded").sort((a, b) => b.contact_priority.score - a.contact_priority.score || b.priority.rank - a.priority.rank || a.name.localeCompare(b.name));
  return <section className="space-y-4" data-testid="contact-first-panel"><div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-xl font-semibold" data-testid="contact-first-heading">Your next best conversations</h2><p className="mt-2 text-xs leading-relaxed text-ink-muted" data-testid="contact-first-description">Customer likelihood + follow-up urgency. Each position has a reason; it is not a conversion probability.</p></div><Button variant="ghost" size="sm" onClick={() => onGuide("priorities")} data-testid="contact-first-guide">How this order works</Button></div>
    <div className="grid grid-cols-3 gap-3">{[{ title: "Overdue", value: candidates.filter((lead) => lead.contact_priority.urgency === "overdue").length }, { title: "Due today · UTC", value: candidates.filter((lead) => lead.contact_priority.urgency === "due-today").length }, { title: "Scheduled ahead", value: candidates.filter((lead) => lead.contact_priority.urgency === "upcoming").length }].map((metric, index) => <div key={metric.title} className="rounded-xl border border-line bg-white p-4" data-testid={`contact-first-metric-${index}`}><p className="text-[11px] text-ink-muted">{metric.title}</p><p className="mt-2 text-2xl font-semibold">{metric.value}</p></div>)}</div>
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/40 px-4 py-3">
      <p className="max-w-3xl text-xs leading-relaxed text-blue-900" data-testid="contact-first-email-delays">After a conversation, choose Log contact to schedule one automatic enquiry email in 1, 2, 3 or 7 days. Recorded permission and email follow-ups must be enabled.</p>
      <button type="button" className="shrink-0 rounded text-xs font-medium text-blue-800 underline-offset-4 transition-colors hover:text-blue-950 hover:underline focus-visible:ring-2 focus-visible:ring-brand" onClick={() => onGuide("scheduling")} data-testid="contact-first-scheduling-guide">Email scheduling guide</button>
    </div>
    <div className="overflow-hidden rounded-xl border border-line bg-white shadow-card">
      {candidates.slice(0, limit).map((lead, index) => <article key={lead.id} className="flex flex-wrap items-start gap-4 border-b border-line p-5 last:border-0" data-testid={`contact-first-row-${lead.id}`}>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-xs font-semibold text-ink-muted" data-testid={`contact-first-rank-${lead.id}`}>{index + 1}</span>
        <div className="min-w-0 flex-1 basis-48">
          <button className="text-left text-sm font-semibold text-navy hover:text-brand" onClick={() => onEdit(lead)} data-testid={`contact-first-open-${lead.id}`}>{lead.name}</button>
          <div className="mt-2 flex items-center gap-2 text-xs text-ink-muted" data-testid={`contact-first-likelihood-${lead.id}`}><span className={`rounded-full border px-2 py-0.5 font-medium ${LEAD_SCORE_STYLES[lead.priority.level]}`} data-testid={`contact-first-score-${lead.id}`}>{lead.priority.level}</span><span>{lead.stage}</span></div>
          <p className="mt-3 text-xs leading-relaxed text-ink-muted" data-testid={`contact-first-reason-${lead.id}`}>{lead.contact_priority.reasons.join(" · ")}</p>
          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-ink-muted" data-testid={`contact-first-next-${lead.id}`}><CalendarClock className="size-3.5 shrink-0" />{lead.next_contact_at ? `Next email: ${new Date(lead.next_contact_at).toLocaleString()}` : "No next enquiry email scheduled"}</p>
          {lead.last_contact_at && <p className="mt-1 text-[10px] text-slate-500" data-testid={`contact-first-last-${lead.id}`}>Last logged contact: {new Date(lead.last_contact_at).toLocaleString()}</p>}
        </div>
        <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={() => onLog(lead)} data-testid={`contact-first-log-${lead.id}`}><CheckCheck className="size-3.5" />Log contact</Button>{lead.next_contact_at && <Button variant="ghost" size="sm" onClick={() => onSchedule(lead)} data-testid={`contact-first-schedule-${lead.id}`}>Change schedule</Button>}</div>
      </article>)}
      {!candidates.length && <div className="p-10 text-center" data-testid="contact-first-empty"><h3 className="text-lg font-semibold">{leads.length ? "No active prospects to recommend" : "A clear starting point for your day"}</h3><p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">{leads.length ? "Converted, opted-out, and explicitly not-interested records are excluded from suggested contact." : "Add a real lead and record their readiness. Your best contacts will appear here with clear reasons."}</p>{!leads.length && <Button variant="outline" className="mt-5" onClick={() => onEdit("new")} data-testid="contact-first-add">Add your first lead</Button>}</div>}
    </div>
    {candidates.length > limit && <Button variant="outline" onClick={() => setLimit(limit + 10)} data-testid="contact-first-load-more">Show more prospects</Button>}
    <p className="flex flex-wrap items-center gap-2 text-[11px] leading-relaxed text-ink-muted" data-testid="scheduler-status"><Clock3 className="size-3.5" />{scheduler.configured ? "Due emails are checked every 15 minutes, including when this page is closed." : "Scheduled sending is not configured yet."}{scheduler.last_run_at ? ` Last check: ${new Date(scheduler.last_run_at).toLocaleString()} · ${scheduler.last_run_status}.` : " No scheduler check recorded yet."}</p>
  </section>;
}

export function LogContactDialog({ lead, pending, error, onClose, onSave }: { lead: LiveLead; pending: boolean; error: string | null; onClose: () => void; onSave: (body: ContactLogCreate) => void }) {
  const allowed = lead.consent && lead.email_enabled && !lead.unsubscribed && lead.stage !== "Converted" && lead.intent !== "not-interested";
  const [draft, setDraft] = useState<ContactLogCreate>({ request_id: crypto.randomUUID(), revision: lead.revision, kind: "call", notes: "", schedule_next: allowed, delay_days: 2 });
  return <Dialog open onOpenChange={(open) => { if (!open && !pending) onClose(); }}>
    <DialogContent className="max-h-[90svh] overflow-y-auto" data-testid="log-contact-dialog">
      <DialogTitle data-testid="log-contact-title">Log contact with {lead.name}</DialogTitle>
      <DialogDescription data-testid="log-contact-description">Record a call, meeting, or email you actually completed. This does not place a call or send an email now.</DialogDescription>
      <form className="mt-2 space-y-5" onSubmit={(e) => { e.preventDefault(); onSave(draft); }} data-testid="log-contact-form">
        <div className="grid gap-2">
          <Label htmlFor="contact-kind" data-testid="contact-kind-label">Contact type</Label>
          <select id="contact-kind" className={selectClass} value={draft.kind} onChange={(e) => setDraft({ ...draft, kind: e.target.value as ContactLogCreate["kind"] })} data-testid="contact-kind"><option value="call">Call completed</option><option value="meeting">Meeting completed</option><option value="email">Email already sent by me</option></select>
        </div>
        <div className="grid gap-2"><Label htmlFor="contact-notes" data-testid="contact-notes-label">Private contact note</Label><Textarea id="contact-notes" value={draft.notes} maxLength={2000} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} placeholder="What did you discuss?" data-testid="contact-notes" /></div>
        <div className="rounded-lg border border-blue-100 bg-blue-50/40 p-4">
          <label className="flex items-start gap-3 text-sm" data-testid="contact-schedule-label"><input type="checkbox" className="mt-1 size-4 shrink-0 accent-blue-600" disabled={!allowed || pending} checked={draft.schedule_next} onChange={(e) => setDraft({ ...draft, schedule_next: e.target.checked })} data-testid="contact-schedule-enabled" />Schedule the next enquiry email</label>
          {allowed ? <>
            <p className="mt-2 text-xs leading-relaxed text-ink-muted" data-testid="contact-replacement-note">Replaces any old pending next contact. One email only, not a series on all four days.</p>
            {draft.schedule_next && <div className="mt-4 space-y-3">
              <fieldset disabled={pending} data-testid="contact-delay">
                <legend className="mb-3 text-xs font-medium text-navy" data-testid="contact-delay-label">Send after this contact is saved</legend>
                <div className="grid grid-cols-4 gap-2">
                  {([1, 2, 3, 7] as const).map((days) => <label key={days} htmlFor={`contact-delay-${days}`} className={`flex cursor-pointer flex-col items-center gap-1 rounded-lg border px-1 py-3 text-center transition-[background-color,border-color,color] has-focus-visible:ring-2 has-focus-visible:ring-brand ${draft.delay_days === days ? "border-blue-500 bg-white text-blue-800 ring-1 ring-blue-500" : "border-line bg-white/60 text-ink-muted hover:border-blue-300"}`} data-testid={`contact-delay-option-${days}`}>
                    <input id={`contact-delay-${days}`} name="contact-delay" type="radio" value={days} checked={draft.delay_days === days} onChange={() => setDraft({ ...draft, delay_days: days })} className="sr-only" data-testid={`contact-delay-${days}`} />
                    <span className="text-xl font-semibold" data-testid={`contact-delay-number-${days}`}>{days}</span>
                    <span className="text-[11px]" data-testid={`contact-delay-unit-${days}`}>{days === 1 ? "day" : "days"}</span>
                  </label>)}
                </div>
              </fieldset>
              <p className="text-xs font-medium text-blue-900" aria-live="polite" data-testid="contact-delay-confirmation">One email, {draft.delay_days} {draft.delay_days === 1 ? "day" : "days"} after you save this contact.</p>
              <p className="text-[11px] leading-relaxed text-ink-muted" data-testid="contact-delay-default">2 days is the default. The countdown starts when you select Log contact &amp; schedule email below.</p>
              <p className="text-xs leading-relaxed text-blue-900" data-testid="contact-real-email-warning">A real enquiry email will go to {lead.email} when due. The scheduler checks every 15 minutes; sending limits can delay it. Private notes, property requirements and readiness ratings are never emailed.</p>
            </div>}
          </> : <p className="mt-3 text-xs leading-relaxed text-ink-muted" data-testid="contact-not-eligible">Scheduling needs recorded permission and email follow-ups enabled for an active, interested prospect. You can still record the contact without sending anything.</p>}
        </div>
        {error && <p role="alert" className="text-sm text-red-700" data-testid="log-contact-error">{error}</p>}
        <div className="flex flex-wrap justify-end gap-3"><Button type="button" variant="outline" disabled={pending} onClick={onClose} data-testid="log-contact-cancel">Cancel</Button><Button disabled={pending} type="submit" data-testid="log-contact-save">{pending ? "Saving…" : draft.schedule_next ? "Log contact & schedule email" : "Log contact only"}</Button></div>
      </form>
    </DialogContent>
  </Dialog>;
}

function localDateTime(value: string) { const date = new Date(value); return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16); }
export function ScheduleDialog({ lead, pending, error, onClose, onSave }: { lead: LiveLead; pending: boolean; error: string | null; onClose: () => void; onSave: (body: NextContactUpdate) => void }) {
  const [date, setDate] = useState(lead.next_contact_at ? localDateTime(lead.next_contact_at) : "");
  return <Dialog open onOpenChange={(open) => { if (!open && !pending) onClose(); }}><DialogContent data-testid="schedule-dialog"><DialogTitle data-testid="schedule-title">Next contact for {lead.name}</DialogTitle><DialogDescription data-testid="schedule-description">Use your local timezone. Choose a future time within 90 days; due emails are checked every 15 minutes. An email already submitting or accepted cannot be recalled.</DialogDescription><form className="mt-3 space-y-5" data-testid="schedule-form" onSubmit={(e) => { e.preventDefault(); onSave({ revision: lead.revision, due_at: new Date(date).toISOString() }); }}><div className="grid gap-2"><Label htmlFor="schedule-date" data-testid="schedule-date-label">Next enquiry email</Label><Input type="datetime-local" id="schedule-date" value={date} required onChange={(e) => setDate(e.target.value)} data-testid="schedule-date" /></div>{error && <p role="alert" className="text-sm text-red-700" data-testid="schedule-error">{error}</p>}<div className="flex flex-wrap justify-between gap-3"><Button type="button" variant="outline" disabled={pending} onClick={() => onSave({ revision: lead.revision, due_at: null })} data-testid="schedule-cancel-email">Cancel scheduled email</Button><Button type="submit" disabled={pending || !date} data-testid="schedule-save">{pending ? "Saving…" : "Save new time"}</Button></div><Button type="button" variant="ghost" className="w-full" disabled={pending} onClick={onClose} data-testid="schedule-keep">Keep current schedule</Button></form></DialogContent></Dialog>;
}