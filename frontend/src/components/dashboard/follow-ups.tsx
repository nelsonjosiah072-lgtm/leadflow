import { useEffect, useState } from "react";
import { Check, CheckCheck, Clock3 } from "lucide-react";
import { format, startOfDay } from "date-fns";
import { Button } from "@/components/ui/button";
import { AgentAvatar } from "@/components/shared/badges";
import { agentById } from "@/data/agents";
import type { FollowUp, Lead } from "@/data/types";
import { cn } from "@/lib/utils";

type TaskTab = "upcoming" | "overdue" | "completed";
export function FollowUps({ tasks, leads, demoDate, onComplete, onOpen, guidedTaskId, locateKey = 0 }: { tasks: FollowUp[]; leads: Lead[]; demoDate: string; onComplete: (id: string) => void; onOpen: (id: string) => void; guidedTaskId?: string; locateKey?: number }) {
  const [tab, setTab] = useState<TaskTab>("upcoming");
  const today = startOfDay(new Date(demoDate)).getTime();
  const guidedTask = tasks.find((task) => task.id === guidedTaskId);
  useEffect(() => {
    if (guidedTask) setTab(guidedTask.completed ? "completed" : new Date(guidedTask.due).getTime() < today ? "overdue" : "upcoming");
  }, [guidedTask?.id, guidedTask?.due, guidedTask?.completed, locateKey, today]);
  const matches = (task: FollowUp, mode: TaskTab) => mode === "completed" ? task.completed : !task.completed && (mode === "overdue" ? new Date(task.due).getTime() < today : new Date(task.due).getTime() >= today);
  const visible = tasks.filter((task) => matches(task, tab)).sort((a, b) => a.due.localeCompare(b.due));
  return <section className="rounded-xl border border-line bg-white shadow-card" data-guided-task={guidedTaskId?.toLowerCase()} data-testid="followup-view"><div className="flex flex-wrap gap-1 border-b border-line p-4" role="tablist" aria-label="Follow-up status">{(["upcoming", "overdue", "completed"] as const).map((mode) => <button key={mode} id={`followup-tab-${mode}`} aria-controls="followup-tab-panel" role="tab" aria-selected={tab === mode} data-testid={`followup-tab-${mode}`} onClick={() => setTab(mode)} className={cn("flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium capitalize transition-colors", tab === mode ? "bg-blue-50 text-blue-700" : "text-ink-muted hover:bg-slate-50")}>{mode}<span className="rounded bg-white/70 px-1.5 text-xs">{tasks.filter((task) => matches(task, mode)).length}</span></button>)}</div>
    <div role="tabpanel" id="followup-tab-panel" aria-labelledby={`followup-tab-${tab}`} className="divide-y divide-line">{visible.map((task) => {
      const lead = leads.find((item) => item.id === task.leadId);
      return <div key={task.id} className={cn("flex flex-wrap items-center gap-4 p-5", guidedTaskId === task.id && "bg-blue-50/40")} data-testid={`followup-task-${task.id.toLowerCase()}`}><span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", task.completed ? "bg-green-50 text-green-600" : tab === "overdue" ? "bg-red-50 text-red-500" : "bg-blue-50 text-blue-500")}>{task.completed ? <CheckCheck className="size-5" /> : <Clock3 className="size-5" />}</span><div className="min-w-0 flex-1 basis-48"><button onClick={() => onOpen(task.leadId)} className="text-left text-sm font-semibold text-navy hover:text-brand" data-testid={`followup-open-${task.id.toLowerCase()}`}>{lead?.name ?? "Prospect"}</button><p className="mt-1 text-sm text-ink-muted" data-testid={`followup-title-${task.id.toLowerCase()}`}>{task.title}</p><div className="mt-2 flex items-center gap-2 text-xs" data-testid={`followup-agent-${task.id.toLowerCase()}`}><AgentAvatar id={task.agentId} className="size-5 text-[8px]" />{agentById(task.agentId).name}</div></div><div className="text-xs text-ink-muted" data-testid={`followup-date-${task.id.toLowerCase()}`}>{format(new Date(task.due), "MMM d, yyyy")}<span className="mt-1 block">{format(new Date(task.due), "h:mm a")}</span></div>{task.completed ? <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700" data-tour-highlight={guidedTaskId === task.id} data-testid={`followup-completed-${task.id.toLowerCase()}`}>Completed</span> : <Button variant="outline" size="sm" onClick={() => onComplete(task.id)} data-tour-highlight={guidedTaskId === task.id} data-testid={`followup-complete-${task.id.toLowerCase()}`}><Check className="size-4" />Mark complete</Button>}</div>;
    })}{!visible.length && <p className="p-12 text-center text-sm text-ink-muted" data-testid="followup-empty-state">No {tab} follow-ups. You're all caught up here.</p>}</div>
    <p className="border-t border-line p-4 text-xs text-ink-muted" data-testid="followup-prototype-note">Tasks are for this prototype only. Completing a task does not send email or SMS.</p>
  </section>;
}