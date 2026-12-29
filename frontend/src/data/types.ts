export const STATUSES = ["New", "Contacted", "Qualified", "Appointment", "Converted"] as const;
export type LeadStatus = (typeof STATUSES)[number];

export const SOURCES = ["Website", "Zillow", "Referral", "Facebook Ads", "Google Ads"] as const;
export type LeadSource = (typeof SOURCES)[number];

export type AgentId = "michael" | "sarah" | "james" | "emily" | "david";

export interface Agent {
  id: AgentId;
  name: string;
  initials: string;
  role: string;
  email: string;
  phone: string;
  color: string; // avatar background
  metrics: { assigned: number; contacted: number; qualified: number; upcoming: number };
}

export interface TimelineEvent {
  id: string;
  at: string; // ISO datetime
  text: string;
  kind: "created" | "status" | "assigned" | "note" | "followup" | "contact";
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  source: LeadSource;
  agentId: AgentId;
  status: LeadStatus;
  lastContact: string; // ISO datetime
  nextFollowUp: string; // yyyy-MM-dd or ""
  interest: string;
  tags: string[];
  notes: string;
  timeline: TimelineEvent[];
}

export interface FollowUp {
  id: string;
  leadId: string;
  title: string;
  agentId: AgentId;
  due: string; // ISO datetime
  completed: boolean;
  completedAt?: string;
}

export interface AutomationRule {
  id: string;
  group: "assignment" | "reminders" | "notifications" | "tasks";
  title: string;
  description: string;
  trigger: string;
  action: string;
  enabled: boolean;
}

export interface SettingsState {
  profile: { fullName: string; email: string; phone: string; title: string };
  company: { name: string; city: string; website: string; license: string };
  team: { defaultAgent: AgentId; assignment: "round-robin" | "manual" | "by-source"; followUpWindow: string };
  notifications: { newLead: boolean; overdue: boolean; dailyDigest: boolean; assignment: boolean };
}
