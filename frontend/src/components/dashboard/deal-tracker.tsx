import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, ClipboardCheck, RefreshCw, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { selectClass } from "./leads-table";
import { apiGet, apiPut } from "@/lib/api";
import { errorMessage } from "@/lib/request-error";
import { moneyInput, parseMoney } from "@/lib/money";
import type { LiveLead } from "@/data/live-types";
import type { DealDetail, DealUpdate, DealWorkspace } from "@/data/growth-types";

function ChecklistForm({ data, lead, workspace, pending, error, onSave }: { data: DealDetail; lead: LiveLead; workspace: DealWorkspace; pending: boolean; error: string | null; onSave: (body: DealUpdate) => void }) {
  const [tasks, setTasks] = useState(data.tasks);
  const [source, setSource] = useState(data.source_id ?? "");
  const [closingDate, setClosingDate] = useState(data.closing_date ?? "");
  const [commission, setCommission] = useState(moneyInput(data.commission_cents));
  const [notes, setNotes] = useState(data.notes);
  const [validation, setValidation] = useState<string | null>(null);
  const closed = tasks.some((task) => task.key === "closing-completed" && task.completed);
  const done = tasks.filter((task) => task.completed).length;
  return <form onSubmit={(event) => {
    event.preventDefault(); setValidation(null);
    try {
      onSave({ revision: data.revision, source_id: source || null,
        tasks: tasks.map(({ key, completed, due_date }) => ({ key, completed, due_date })),
        closing_date: closed ? closingDate || null : null, commission_cents: closed && commission.trim() ? parseMoney(commission) : null, notes });
    } catch (cause) { setValidation(cause instanceof Error ? cause.message : "Check the amount."); }
  }} data-testid="deal-checklist-form">
    <fieldset disabled={pending} className="min-w-0 space-y-6 p-5">
      <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-4 text-xs leading-relaxed text-blue-950" data-testid="deal-privacy-note">This is your private checklist. Your company’s managers see source-level ROI totals, not these notes or task details. Updates here do not change lead stages, schedule appointments, move money, or send emails.</div>
      <div className="space-y-2"><Label htmlFor="deal-source" data-testid="deal-source-label">Lead source</Label><select id="deal-source" className={`${selectClass} w-full`} value={source} onChange={(event) => setSource(event.target.value)} data-testid="deal-source"><option value="">Unattributed</option>{workspace.sources.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>{!workspace.sources.length && <p className="text-xs text-ink-muted" data-testid="deal-no-sources">{workspace.has_company ? "Ask your manager to add company lead sources in Source ROI." : "Join or create a company to use shared lead sources. Your checklist still works."}</p>}</div>
      <div><div className="mb-2 flex justify-between text-xs text-ink-muted"><span data-testid="deal-progress-caption">Offer-to-closing progress</span><span data-testid="deal-progress-count">{done} of 11 complete</span></div><div className="h-1.5 overflow-hidden rounded bg-slate-100" role="progressbar" aria-label="Checklist completion" aria-valuemin={0} aria-valuemax={11} aria-valuenow={done} data-testid="deal-progress-bar"><div className="h-full rounded bg-brand transition-[width] duration-200" style={{ width: `${done / 11 * 100}%` }} /></div></div>
      <ol className="divide-y divide-line rounded-xl border border-line" data-testid="deal-milestones">{tasks.map((task, index) => <li key={task.key} className="space-y-2 p-3 sm:p-4" data-testid={`deal-task-${task.key}`}><div className="flex items-start gap-3"><input id={`deal-task-${task.key}`} type="checkbox" className="mt-1 size-4 shrink-0 accent-blue-600" checked={task.completed} onChange={(event) => setTasks(tasks.map((item) => item.key === task.key ? { ...item, completed: event.target.checked } : item))} data-testid={`deal-task-checkbox-${task.key}`} /><Label htmlFor={`deal-task-${task.key}`} className="min-w-0 flex-1 text-sm leading-relaxed" data-testid={`deal-task-title-${task.key}`}>{index + 1}. {task.title}</Label></div><div className="ml-7 flex flex-wrap items-center justify-between gap-2"><label htmlFor={`due-${task.key}`} className="text-[11px] text-ink-muted" data-testid={`deal-task-due-label-${task.key}`}>Optional due date</label><Input id={`due-${task.key}`} type="date" value={task.due_date ?? ""} onChange={(event) => setTasks(tasks.map((item) => item.key === task.key ? { ...item, due_date: event.target.value || null } : item))} className="h-8 w-40 text-xs" data-testid={`deal-task-due-${task.key}`} /></div>{!task.completed && task.due_date && task.due_date < workspace.server_today && <p className="ml-7 text-xs text-red-700" data-testid={`deal-task-overdue-${task.key}`}>Overdue</p>}</li>)}</ol>
      {closed && <section className="space-y-4 rounded-xl border border-line bg-slate-50 p-4" data-testid="deal-closing-fields"><h3 className="text-sm font-semibold" data-testid="deal-closing-heading">Record the outcome</h3><div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="deal-closing-date" data-testid="deal-closing-date-label">Actual closing date</Label><Input id="deal-closing-date" type="date" required max={workspace.server_today} value={closingDate} onChange={(event) => setClosingDate(event.target.value)} data-testid="deal-closing-date" /></div><div className="space-y-2"><Label htmlFor="deal-commission" data-testid="deal-commission-label">Earned commission (USD)</Label><Input id="deal-commission" type="number" min="0" step="0.01" placeholder="Not recorded" value={commission} onChange={(event) => setCommission(event.target.value)} data-testid="deal-commission" /></div></div><p className="text-xs leading-relaxed text-ink-muted" data-testid="deal-commission-note">Only completed closings contribute commission to the closing month’s ROI. Leave commission blank if it is unknown; enter 0 only for a genuine zero amount.</p>{lead.stage !== "Converted" && <p className="text-xs text-amber-800" data-testid="deal-stage-reminder">This lead is still {lead.stage}. Mark it Converted in Your leads separately if enquiry follow-ups should stop.</p>}{done < 11 && <p className="text-xs text-amber-800" data-testid="deal-incomplete-closing">This closing still has unchecked milestones. Review any outstanding tasks.</p>}</section>}
      <div className="space-y-2"><Label htmlFor="deal-notes" data-testid="deal-notes-label">Private deal notes</Label><Textarea id="deal-notes" maxLength={3000} rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Details only you can see" data-testid="deal-notes" /></div>
      {(validation || error) && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700" data-testid="deal-save-error">{validation || error}</p>}
      <Button type="submit" className="w-full" disabled={pending} data-testid="deal-save">{pending ? "Saving…" : "Save checklist & outcome"}</Button>
    </fieldset>
  </form>;
}

function DealEditor({ lead, workspace, userId, onClose }: { lead: LiveLead; workspace: DealWorkspace; userId: string; onClose: () => void }) {
  const cache = useQueryClient();
  const query = useQuery({ queryKey: ["deal-detail", userId, lead.id], queryFn: () => apiGet<DealDetail>(`/live/deals/${lead.id}`), retry: false, refetchOnWindowFocus: false });
  const save = useMutation({ mutationFn: (body: DealUpdate) => apiPut<DealDetail>(`/live/deals/${lead.id}`, body), onSuccess: async () => { await Promise.all([cache.invalidateQueries({ queryKey: ["deal-workspace", userId] }), cache.invalidateQueries({ queryKey: ["deal-detail", userId, lead.id] }), cache.invalidateQueries({ queryKey: ["source-roi"] })]); toast.success("Checklist and outcome saved. No email sent."); onClose(); } });
  return <Sheet open onOpenChange={(open) => { if (!open && !save.isPending) onClose(); }}><SheetContent className="w-full overflow-y-auto p-0 sm:max-w-2xl" data-testid="deal-editor"><SheetHeader className="border-b border-line p-5 pr-12"><SheetTitle data-testid="deal-editor-title">{lead.name}</SheetTitle><SheetDescription data-testid="deal-editor-description">Your offer-to-closing checklist · 11 milestones</SheetDescription></SheetHeader>{query.isPending ? <p className="p-6 text-sm" data-testid="deal-detail-loading">Loading your checklist…</p> : query.isError ? <div className="space-y-4 p-6" data-testid="deal-detail-error"><p className="text-sm text-red-700">{errorMessage(query.error)}</p><Button variant="outline" onClick={() => query.refetch()} data-testid="deal-detail-retry">Try again</Button></div> : <ChecklistForm key={query.data.revision} data={query.data} lead={lead} workspace={workspace} pending={save.isPending} error={save.error ? errorMessage(save.error) : null} onSave={(body) => save.mutate(body)} />}</SheetContent></Sheet>;
}

export function DealTracker({ leads, userId }: { leads: LiveLead[]; userId: string }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<LiveLead | null>(null);
  const query = useQuery({ queryKey: ["deal-workspace", userId], queryFn: () => apiGet<DealWorkspace>("/live/deals"), retry: false, refetchInterval: 30000 });
  const data = query.isError ? undefined : query.data;
  const summaries = new Map(data?.deals.map((deal) => [deal.lead_id, deal]));
  const sources = new Map(data?.sources.map((source) => [source.id, source.name]));
  const visible = leads.filter((lead) => {
    const deal = summaries.get(lead.id);
    return lead.name.toLowerCase().includes(search.toLowerCase()) && (filter === "all" || (filter === "closed" && deal?.closing_completed) || (filter === "open" && deal && !deal.closing_completed) || (filter === "overdue" && !!deal?.overdue_count));
  });
  return <section className="space-y-5" data-testid="deal-tracker"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold tracking-widest text-brand uppercase" data-testid="deal-eyebrow">From offer to keys</p><h2 className="mt-2 text-2xl font-semibold" data-testid="deal-heading">Keep every closing on track.</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted" data-testid="deal-intro">Open any of your leads to assign a source, track your 11 milestones, and record earned commission. Converted leads stay available here.</p></div><Button variant="outline" size="sm" disabled={query.isFetching} onClick={() => query.refetch()} data-testid="deals-refresh"><RefreshCw className="size-3.5" />Refresh</Button></div>
    {query.isPending && <p className="p-6 text-sm text-ink-muted" data-testid="deals-loading">Loading your deal progress…</p>}
    {query.isError && <div className="rounded-xl border border-red-200 bg-white p-5" data-testid="deals-error"><p className="text-sm text-red-700">{errorMessage(query.error)}</p><Button variant="outline" className="mt-3" onClick={() => query.refetch()} data-testid="deals-retry">Try again</Button></div>}
    {data && <><div className="grid gap-3 sm:grid-cols-3">{[["Tracked deals", data.deals.length], ["Closed deals", data.deals.filter((d) => d.closing_completed).length], ["Overdue tasks", data.deals.reduce((sum, d) => sum + d.overdue_count, 0)]].map(([label, count], index) => <div key={label} className="rounded-xl border border-line bg-white p-5" data-testid={`deal-stat-${index}`}><p className="text-xs text-ink-muted" data-testid={`deal-stat-label-${index}`}>{label}</p><p className="mt-2 text-2xl font-semibold" data-testid={`deal-stat-value-${index}`}>{count}</p></div>)}</div><div className="overflow-hidden rounded-xl border border-line bg-white"><div className="flex flex-wrap gap-3 border-b border-line p-4"><div className="relative min-w-40 flex-1"><Search className="absolute top-3 left-3 size-4 text-ink-muted" /><Input aria-label="Find a lead for its checklist" className="pl-9" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a lead" data-testid="deal-search" /></div><select className={selectClass} aria-label="Filter deals" value={filter} onChange={(event) => setFilter(event.target.value)} data-testid="deal-filter"><option value="all">All your leads</option><option value="open">In progress</option><option value="closed">Closing completed</option><option value="overdue">Overdue tasks</option></select></div><div className="divide-y divide-line">{visible.map((lead) => {
      const deal = summaries.get(lead.id);
      return <article key={lead.id} className="flex flex-wrap items-center justify-between gap-4 p-5 transition-colors hover:bg-slate-50" data-testid={`deal-row-${lead.id}`}><div className="min-w-0 flex-1"><h3 className="text-sm font-semibold" data-testid={`deal-name-${lead.id}`}>{lead.name}</h3><p className="mt-1 text-xs text-ink-muted" data-testid={`deal-source-name-${lead.id}`}>{sources.get(deal?.source_id ?? "") ?? "Unattributed"} · {lead.stage}</p></div><div className="text-xs sm:text-right"><p className={deal?.closing_completed ? "font-medium text-emerald-700" : "text-ink-muted"} data-testid={`deal-status-${lead.id}`}>{deal?.closing_completed ? "Closing completed" : deal ? "In progress" : "Not started"} · {deal?.completed_count ?? 0}/11</p>{deal?.next_due_date && <p className={`mt-1 ${deal.overdue_count ? "text-red-700" : "text-ink-muted"}`} data-testid={`deal-next-due-${lead.id}`}>Next due: {deal.next_due_date}{deal.overdue_count ? ` · ${deal.overdue_count} overdue` : ""}</p>}</div><Button variant="outline" size="sm" onClick={() => setSelected(lead)} data-testid={`deal-open-${lead.id}`}><ClipboardCheck className="size-3.5" />Checklist<ArrowUpRight className="size-3" /></Button></article>;
    })}</div>{!visible.length && <p className="p-10 text-center text-sm text-ink-muted" data-testid="deals-empty">{leads.length ? "No leads match this view." : "Add a lead in Your leads, then return here to start its checklist."}</p>}</div></>}
    {selected && data && <DealEditor lead={selected} workspace={data} userId={userId} onClose={() => setSelected(null)} />}
  </section>;
}