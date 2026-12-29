import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { buildLeads } from "@/data/leads";
import { buildFollowUps, DEFAULT_RULES, DEFAULT_SETTINGS } from "@/data/follow-ups";
import { agentById } from "@/data/agents";
import { SOURCES, STATUSES } from "@/data/types";
import type { AutomationRule, FollowUp, Lead, SettingsState, TimelineEvent } from "@/data/types";

const STORAGE_KEY = "leadflow-workspace-v1";
const agentSchema = z.enum(["michael", "sarah", "james", "emily", "david"]);
const validDate = z.string().refine((v) => Number.isFinite(Date.parse(v)));
const eventSchema = z.object({ id: z.string(), at: validDate, text: z.string(), kind: z.enum(["created", "status", "assigned", "note", "followup", "contact"]) });
const leadSchema = z.object({
  id: z.string(), name: z.string(), email: z.string(), phone: z.string(), source: z.enum(SOURCES), agentId: agentSchema,
  status: z.enum(STATUSES), lastContact: validDate, nextFollowUp: z.string(), interest: z.string(), tags: z.array(z.string()),
  notes: z.string(), timeline: z.array(eventSchema),
});
const workspaceSchema = z.object({
  version: z.literal(1), demoDate: validDate, leads: z.array(leadSchema).length(15),
  followUps: z.array(z.object({ id: z.string(), leadId: z.string(), title: z.string(), agentId: agentSchema, due: validDate, completed: z.boolean(), completedAt: validDate.optional() })),
  rules: z.array(z.object({ id: z.string(), group: z.enum(["assignment", "reminders", "notifications", "tasks"]), title: z.string(), description: z.string(), trigger: z.string(), action: z.string(), enabled: z.boolean() })),
  settings: z.object({
    profile: z.object({ fullName: z.string(), email: z.string(), phone: z.string(), title: z.string() }),
    company: z.object({ name: z.string(), city: z.string(), website: z.string(), license: z.string() }),
    team: z.object({ defaultAgent: agentSchema, assignment: z.enum(["round-robin", "manual", "by-source"]), followUpWindow: z.string() }),
    notifications: z.object({ newLead: z.boolean(), overdue: z.boolean(), dailyDigest: z.boolean(), assignment: z.boolean() }),
  }),
  activity: z.array(z.object({ id: z.string(), at: validDate, text: z.string(), detail: z.string() })),
});

interface Workspace {
  version: 1;
  demoDate: string;
  leads: Lead[];
  followUps: FollowUp[];
  rules: AutomationRule[];
  settings: SettingsState;
  activity: { id: string; at: string; text: string; detail: string }[];
}

function freshWorkspace(): Workspace {
  const now = new Date();
  return { version: 1, demoDate: now.toISOString(), leads: buildLeads(now), followUps: buildFollowUps(now), rules: structuredClone(DEFAULT_RULES), settings: structuredClone(DEFAULT_SETTINGS), activity: [] };
}

function loadWorkspace(): Workspace {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return workspaceSchema.parse(JSON.parse(raw));
  } catch { /* Old or invalid local data safely falls back to the fictional sample. */ }
  return freshWorkspace();
}

export type LeadEdits = Pick<Lead, "status" | "agentId" | "notes" | "nextFollowUp">;

export function useDashboardStore() {
  const [state, setState] = useState<Workspace>(loadWorkspace);
  const [persistent, setPersistent] = useState(true);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); setPersistent(true); }
    catch { setPersistent(false); }
  }, [state]);

  const updateLead = (id: string, edits: LeadEdits) => {
    const at = new Date().toISOString();
    setState((prev) => {
      const old = prev.leads.find((lead) => lead.id === id);
      if (!old) return prev;
      const events: TimelineEvent[] = [];
      const event = (text: string, kind: TimelineEvent["kind"]) => events.push({ id: crypto.randomUUID(), at, text, kind });
      if (old.status !== edits.status) event(`Status changed from ${old.status} to ${edits.status}`, "status");
      if (old.agentId !== edits.agentId) event(`Lead assigned to ${agentById(edits.agentId).name}`, "assigned");
      if (old.notes !== edits.notes) event("Contact notes updated", "note");
      let tasks = prev.followUps.map((task) => task.leadId === id && !task.completed ? { ...task, agentId: edits.agentId } : task);
      if (old.nextFollowUp !== edits.nextFollowUp) {
        event(edits.nextFollowUp ? `Next follow-up set to ${edits.nextFollowUp}` : "Pending follow-ups cleared", "followup");
        const pending = tasks.filter((task) => task.leadId === id && !task.completed).sort((a, b) => a.due.localeCompare(b.due))[0];
        if (!edits.nextFollowUp) tasks = tasks.filter((task) => task.leadId !== id || task.completed);
        else {
          const due = new Date(`${edits.nextFollowUp}T10:00:00`).toISOString();
          if (pending) tasks = tasks.map((task) => task.id === pending.id ? { ...task, due } : task);
          else tasks = [...tasks, { id: crypto.randomUUID(), leadId: id, title: "Follow up with prospect", agentId: edits.agentId, due, completed: false }];
        }
      }
      return {
        ...prev, followUps: tasks,
        leads: prev.leads.map((lead) => lead.id === id ? { ...lead, ...edits, timeline: [...events, ...lead.timeline] } : lead),
        activity: [...events.map((e) => ({ ...e, detail: old.name })), ...prev.activity].slice(0, 50),
      };
    });
    toast.success("Lead updated in this browser");
  };

  const completeFollowUp = (id: string) => {
    const at = new Date().toISOString();
    setState((prev) => {
      const task = prev.followUps.find((item) => item.id === id);
      if (!task || task.completed) return prev;
      const followUps = prev.followUps.map((item) => item.id === id ? { ...item, completed: true, completedAt: at } : item);
      const next = followUps.filter((item) => item.leadId === task.leadId && !item.completed).sort((a, b) => a.due.localeCompare(b.due))[0];
      const event: TimelineEvent = { id: crypto.randomUUID(), at, text: `Follow-up completed: ${task.title}`, kind: "followup" };
      const lead = prev.leads.find((item) => item.id === task.leadId);
      const date = next ? new Date(next.due) : null;
      const nextDate = date ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}` : "";
      return { ...prev, followUps, leads: prev.leads.map((item) => item.id === task.leadId ? { ...item, nextFollowUp: nextDate, timeline: [event, ...item.timeline] } : item), activity: [{ ...event, detail: lead?.name ?? task.title }, ...prev.activity].slice(0, 50) };
    });
    toast.success("Follow-up marked complete — no message was sent");
  };

  const toggleRule = (id: string) => {
    setState((prev) => ({ ...prev, rules: prev.rules.map((rule) => rule.id === id ? { ...rule, enabled: !rule.enabled } : rule) }));
    toast.success("Preview preference saved — no automation will run");
  };
  const saveSettings = (settings: SettingsState) => { setState((prev) => ({ ...prev, settings })); toast.success("Settings saved in this browser"); };
  const reset = () => { setState(freshWorkspace()); toast.success("Fictional demo data restored"); };
  return { state, persistent, updateLead, completeFollowUp, toggleRule, saveSettings, reset };
}