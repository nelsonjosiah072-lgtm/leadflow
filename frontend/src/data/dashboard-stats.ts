import type { LeadSource, LeadStatus } from "./types";

// All figures are fictional, illustrative prototype data.
export const OVERVIEW_STATS = [
  { key: "total", label: "Total Leads", value: 248, trend: "+12%" },
  { key: "new", label: "New Leads", value: 32, trend: "+8 this week" },
  { key: "contacted", label: "Contacted", value: 86, trend: "+5%" },
  { key: "qualified", label: "Qualified", value: 54, trend: "+3%" },
  { key: "followups", label: "Follow-Ups Due", value: 12, trend: "4 today" },
] as const;

export const PIPELINE_TOTALS: Record<LeadStatus, number> = {
  New: 32,
  Contacted: 86,
  Qualified: 54,
  Appointment: 18,
  Converted: 58,
};

export const STAGE_COLORS: Record<LeadStatus, string> = {
  New: "#3B82F6",
  Contacted: "#60A5FA",
  Qualified: "#101C31",
  Appointment: "#F59E0B",
  Converted: "#16A34A",
};

export const LEADS_BY_SOURCE: { source: LeadSource; leads: number }[] = [
  { source: "Website", leads: 74 },
  { source: "Zillow", leads: 68 },
  { source: "Referral", leads: 46 },
  { source: "Facebook Ads", leads: 34 },
  { source: "Google Ads", leads: 26 },
];

export const LEADS_OVER_TIME = [
  { month: "Jan", leads: 28, converted: 5 },
  { month: "Feb", leads: 31, converted: 6 },
  { month: "Mar", leads: 36, converted: 7 },
  { month: "Apr", leads: 42, converted: 9 },
  { month: "May", leads: 39, converted: 10 },
  { month: "Jun", leads: 47, converted: 11 },
  { month: "Jul", leads: 25, converted: 10 },
];

export const AGENT_ACTIVITY = [
  { agent: "Michael", calls: 18, emails: 26, notes: 12 },
  { agent: "Sarah", calls: 34, emails: 41, notes: 22 },
  { agent: "James", calls: 29, emails: 33, notes: 17 },
  { agent: "Emily", calls: 25, emails: 30, notes: 19 },
  { agent: "David", calls: 21, emails: 24, notes: 11 },
];

export const FOLLOWUP_PERFORMANCE = [
  { week: "Wk 1", onTime: 21, late: 4, missed: 2 },
  { week: "Wk 2", onTime: 24, late: 3, missed: 2 },
  { week: "Wk 3", onTime: 26, late: 3, missed: 1 },
  { week: "Wk 4", onTime: 29, late: 2, missed: 1 },
  { week: "Wk 5", onTime: 31, late: 2, missed: 1 },
  { week: "Wk 6", onTime: 33, late: 1, missed: 1 },
];

export const RECENT_ACTIVITY = [
  { id: "a1", kind: "new", text: "New lead received", detail: "Olivia Bennett · Website", time: "8 min ago" },
  { id: "a2", kind: "assigned", text: "Lead assigned to Sarah Mitchell", detail: "Marcus Lee · Zillow", time: "24 min ago" },
  { id: "a3", kind: "followup", text: "Follow-up completed", detail: "Priya Shah · by James Carter", time: "1 hr ago" },
  { id: "a4", kind: "status", text: "Lead status updated", detail: "Ethan Brooks → Qualified", time: "2 hr ago" },
  { id: "a5", kind: "appointment", text: "Appointment scheduled", detail: "Hannah Kim · Thu, 2:30 PM", time: "3 hr ago" },
] as const;
