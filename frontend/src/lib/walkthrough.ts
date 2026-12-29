import { useEffect, useState } from "react";
import { z } from "zod";
import { agentById } from "@/data/agents";
import type { FollowUp, Lead } from "@/data/types";

const KEY = "leadflow-walkthrough-v1";
const outcomeSchema = z.object({ status: z.enum(["pending", "completed", "skipped", "previously-complete"]), summary: z.string() });
const schema = z.object({
  version: z.literal(1), mode: z.enum(["idle", "active", "paused", "finished"]), dismissed: z.boolean(),
  step: z.number().int().min(0).max(3), leadId: z.string(), searched: z.boolean(),
  outcomes: z.array(outcomeSchema).length(4),
  baseline: z.object({ agentId: z.string(), notes: z.string(), stage: z.string() }),
  taskId: z.string().nullable(), taskWasPending: z.boolean(),
});
export type WalkthroughState = z.infer<typeof schema>;
export const TOUR_STEPS = ["Find a prospect", "Give the lead an owner", "Move the opportunity forward", "Finish the next action"] as const;

function emptyGuide(): WalkthroughState {
  return { version: 1, mode: "idle", dismissed: false, step: 0, leadId: "LD-1040", searched: false,
    outcomes: TOUR_STEPS.map(() => ({ status: "pending", summary: "Not attempted" })),
    baseline: { agentId: "", notes: "", stage: "" }, taskId: null, taskWasPending: false };
}
function loadGuide(): WalkthroughState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const saved = schema.parse(JSON.parse(raw));
      // A return visit offers Resume rather than reopening the walkthrough or a modal.
      return { ...saved, mode: saved.mode === "active" ? "paused" : saved.mode };
    }
  } catch { /* Invalid guide data never resets workspace records. */ }
  return emptyGuide();
}
function result(state: WalkthroughState, index: number, status: WalkthroughState["outcomes"][number]["status"], summary: string): WalkthroughState {
  return { ...state, outcomes: state.outcomes.map((item, i) => i === index ? { status, summary } : item) };
}

export function useWalkthrough(leads: Lead[], tasks: FollowUp[]) {
  const [state, setState] = useState<WalkthroughState>(loadGuide);
  const [persistent, setPersistent] = useState(true);
  const lead = leads.find((item) => item.id === state.leadId) ?? leads[0];
  const active = state.mode === "active";
  const task = tasks.find((item) => item.id === state.taskId && item.leadId === lead?.id);
  const leadTasks = tasks.filter((item) => item.leadId === lead?.id);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); setPersistent(true); }
    catch { setPersistent(false); }
  }, [state]);

  // Saved workspace state is the source of truth, never unsubmitted form drafts.
  useEffect(() => {
    if (!active || !lead || state.outcomes[state.step].status !== "pending") return;
    if (state.step === 1 && lead.agentId !== state.baseline.agentId && lead.notes.trim() && lead.notes.trim() !== state.baseline.notes.trim()) {
      setState((prev) => result(prev, 1, "completed", `Saved ${agentById(lead.agentId).name} as owner and updated the contact note.`));
    } else if (state.step === 2 && lead.status !== state.baseline.stage) {
      setState((prev) => result(prev, 2, "completed", `Moved ${lead.name} from ${state.baseline.stage} to ${lead.status} on the sample pipeline.`));
    } else if (state.step === 3) {
      if (!task) {
        const available = leadTasks.find((item) => !item.completed) ?? leadTasks[0];
        if (available) setState((prev) => ({ ...prev, taskId: available.id, taskWasPending: !available.completed }));
      } else if (task.completed && state.taskWasPending) {
        setState((prev) => result(prev, 3, "completed", `Marked “${task.title}” complete in this prototype. No message was sent.`));
      } else if (task.completed) {
        // A visitor can choose to schedule another task instead of acknowledging
        // an old completion. Follow the task they saved, without changing either.
        const newlyPending = leadTasks.find((item) => !item.completed);
        if (newlyPending) setState((prev) => ({ ...prev, taskId: newlyPending.id, taskWasPending: true }));
      }
    }
  }, [active, lead, leadTasks, state.step, state.outcomes, state.baseline, state.taskWasPending, task]);

  const start = () => {
    if (!lead) return;
    const firstTask = leadTasks.find((item) => !item.completed) ?? leadTasks[0];
    setState({ ...emptyGuide(), mode: "active", leadId: lead.id, baseline: { agentId: lead.agentId, notes: lead.notes, stage: lead.status }, taskId: firstTask?.id ?? null, taskWasPending: !!firstTask && !firstTask.completed });
  };
  const resume = () => setState((prev) => ({ ...prev, mode: prev.mode === "finished" ? "finished" : "active", dismissed: false, taskWasPending: task ? !task.completed : false }));
  const pause = () => setState((prev) => ({ ...prev, mode: prev.mode === "active" ? "paused" : prev.mode, dismissed: true }));
  const reveal = () => setState((prev) => ({ ...prev, dismissed: false }));
  const search = (query: string) => {
    if (!active || state.step !== 0 || !lead || state.outcomes[0].status !== "pending") return;
    const term = query.trim().toLowerCase();
    const matches = term.length > 0 && `${lead.name} ${lead.email} ${lead.phone} ${lead.interest} ${lead.tags.join(" ")}`.toLowerCase().includes(term);
    setState((prev) => prev.searched === matches ? prev : { ...prev, searched: matches });
  };
  const opened = (id: string) => {
    if (active && state.step === 0 && id === lead?.id && state.searched && state.outcomes[0].status === "pending") {
      setState((prev) => result(prev, 0, "completed", `Searched for and opened ${lead.name}, with source, contact details, and history together.`));
    }
  };
  const enter = (prev: WalkthroughState, step: number): WalkthroughState => {
    const next = { ...prev, step };
    if (step === 2 && prev.outcomes[2].status === "pending" && lead) next.baseline = { ...prev.baseline, stage: lead.status };
    if (step === 3 && prev.outcomes[3].status === "pending") next.taskWasPending = task ? !task.completed : false;
    return next;
  };
  const back = () => setState((prev) => enter(prev, Math.max(0, prev.step - 1)));
  const next = () => setState((prev) => {
    if (prev.outcomes[prev.step].status === "pending") return prev;
    return prev.step === 3 ? { ...prev, mode: "finished" } : enter(prev, prev.step + 1);
  });
  const skip = () => setState((prev) => {
    const skipped = result(prev, prev.step, "skipped", "Skipped this step. Any changes you saved are still kept in the workspace.");
    return prev.step === 3 ? { ...skipped, mode: "finished" } : enter(skipped, prev.step + 1);
  });
  const retry = () => {
    if (!lead) return;
    setState((prev) => ({ ...result(prev, prev.step, "pending", "Not completed"), searched: prev.step === 0 ? false : prev.searched,
      baseline: { agentId: lead.agentId, notes: lead.notes, stage: lead.status }, taskWasPending: !!task && !task.completed }));
  };
  const acknowledge = () => {
    if (active && state.step === 3 && task?.completed && !state.taskWasPending) {
      setState((prev) => result(prev, 3, "previously-complete", `“${task.title}” was already complete before this step. No task was completed again.`));
    }
  };
  const clear = () => setState(emptyGuide());
  return { state, active, lead, task, persistent, start, resume, pause, reveal, search, opened, back, next, skip, retry, acknowledge, clear };
}
export type Walkthrough = ReturnType<typeof useWalkthrough>;