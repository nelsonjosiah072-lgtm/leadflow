import { addDays, setHours, setMinutes, startOfDay, subDays } from "date-fns";
import type { AgentId, AutomationRule, FollowUp, SettingsState } from "./types";

type Seed = [leadId: string, title: string, agent: AgentId, dayOffset: number, hour: number, completed: boolean];

const SEEDS: Seed[] = [
  ["LD-1043", "Call to confirm listing timeline", "emily", 0, 10, false],
  ["LD-1049", "Send duplex listings in Highland Park", "david", 0, 14, false],
  ["LD-1040", "Intro call — home valuation request", "sarah", 1, 9, false],
  ["LD-1046", "Welcome email + buyer's guide follow-up", "james", 1, 11, false],
  ["LD-1048", "Prepare comps for listing consult", "emily", 1, 15, false],
  ["LD-1041", "Share North Loop condo shortlist", "sarah", 2, 10, false],
  ["LD-1044", "Confirm Thursday showing", "david", 2, 13, false],
  ["LD-1053", "Single-level home tour options", "sarah", 2, 16, false],
  ["LD-1042", "Review pre-approval letter", "james", 3, 9, false],
  ["LD-1051", "Schedule model home tour", "james", 4, 11, false],
  ["LD-1047", "Email follow-up after voicemail", "sarah", -1, 10, false],
  ["LD-1050", "Send updated Maple Grove listings", "michael", -2, 9, false],
  ["LD-1054", "Return call request", "david", -3, 15, false],
  ["LD-1045", "Closing checklist review", "michael", -4, 11, true],
  ["LD-1052", "Request review after closing", "emily", -2, 14, true],
  ["LD-1042", "Initial qualification call", "james", -5, 10, true],
];

export function buildFollowUps(now = new Date()): FollowUp[] {
  const today = startOfDay(now);
  return SEEDS.map(([leadId, title, agentId, off, hour, completed], i) => {
    const day = off >= 0 ? addDays(today, off) : subDays(today, -off);
    const due = setMinutes(setHours(day, hour), i % 2 ? 30 : 0);
    return {
      id: `FU-${200 + i}`,
      leadId,
      title,
      agentId,
      due: due.toISOString(),
      completed,
      completedAt: completed ? addDays(due, 0).toISOString() : undefined,
    };
  });
}

export const DEFAULT_RULES: AutomationRule[] = [
  { id: "r1", group: "assignment", title: "Round-robin new website leads", description: "Distribute new website leads evenly across available agents.", trigger: "Lead source is Website", action: "Assign to next agent in rotation", enabled: true },
  { id: "r2", group: "assignment", title: "Route Zillow leads to Sarah Mitchell", description: "Send Zillow inquiries to the agent who handles that source.", trigger: "Lead source is Zillow", action: "Assign to Sarah Mitchell", enabled: true },
  { id: "r3", group: "reminders", title: "24-hour first-contact reminder", description: "Remind the assigned agent if a new lead has no contact logged.", trigger: "No contact within 24 hours", action: "Create in-app reminder for agent", enabled: true },
  { id: "r4", group: "reminders", title: "Weekly nurture reminder for qualified leads", description: "Keep qualified prospects warm with a weekly check-in task.", trigger: "Status is Qualified for 7 days", action: "Remind agent to check in", enabled: false },
  { id: "r5", group: "notifications", title: "New lead notification", description: "Show an in-app notification when a lead is assigned to you.", trigger: "Lead assigned", action: "In-app notification to agent", enabled: true },
  { id: "r6", group: "notifications", title: "Overdue follow-up alert to broker", description: "Flag follow-ups that are more than a day overdue.", trigger: "Follow-up overdue by 1 day", action: "In-app alert to Michael Anderson", enabled: false },
  { id: "r7", group: "tasks", title: "Create intro call task", description: "Add a call task automatically when a new lead arrives.", trigger: "New lead created", action: "Create task: Intro call (due in 1 day)", enabled: true },
  { id: "r8", group: "tasks", title: "Post-appointment follow-up task", description: "Add a follow-up task after an appointment stage change.", trigger: "Status changes to Appointment", action: "Create task: Follow up (due in 2 days)", enabled: false },
];

export const DEFAULT_SETTINGS: SettingsState = {
  profile: { fullName: "Michael Anderson", email: "michael@andersonrealty.example", phone: "(612) 555-0101", title: "Broker / Owner" },
  company: { name: "Anderson Realty Group", city: "Minneapolis, MN", website: "andersonrealty.example", license: "MN-BRK-000000 (sample)" },
  team: { defaultAgent: "sarah", assignment: "round-robin", followUpWindow: "24" },
  notifications: { newLead: true, overdue: true, dailyDigest: false, assignment: true },
};
