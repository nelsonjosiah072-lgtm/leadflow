export type PlanId = "solo" | "team" | "brokerage";

export interface Plan {
  id: PlanId;
  name: string;
  monthly: number;
  annual: number;
  maxUsers: number;
  maxActiveLeads: number;
  tagline: string;
  features: string[];
  popular?: boolean;
}

// Proposed prototype pricing — not finalized commercial terms.
export const PLANS: Plan[] = [
  {
    id: "solo",
    name: "Solo",
    monthly: 79,
    annual: 790,
    maxUsers: 1,
    maxActiveLeads: 500,
    tagline: "For independent real estate agents.",
    features: ["1 user", "Up to 500 active leads", "Lead management", "Sales pipeline", "Follow-up reminders", "Contact notes and history", "Basic reporting"],
  },
  {
    id: "team",
    name: "Team",
    monthly: 179,
    annual: 1790,
    maxUsers: 5,
    maxActiveLeads: 2500,
    popular: true,
    tagline: "For growing real estate teams.",
    features: [
      "Up to 5 users",
      "Up to 2,500 active leads",
      "Everything in Solo",
      "Team lead assignment",
      "Agent performance dashboard",
      "Advanced pipeline",
      "Follow-up task management",
      "Basic automation",
      "Lead source reporting",
    ],
  },
  {
    id: "brokerage",
    name: "Brokerage",
    monthly: 329,
    annual: 3290,
    maxUsers: 15,
    maxActiveLeads: 10000,
    tagline: "For larger real estate teams and brokerages.",
    features: [
      "Up to 15 users",
      "Up to 10,000 active leads",
      "Everything in Team",
      "Advanced automation",
      "Custom lead assignment rules",
      "Advanced reporting",
      "Custom statuses",
      "Priority support",
    ],
  },
];

export function recommendPlan(users: number, activeLeads: number): Plan | undefined {
  if (!Number.isSafeInteger(users) || users < 1 || !Number.isSafeInteger(activeLeads) || activeLeads < 0) return undefined;
  return PLANS.find((plan) => users <= plan.maxUsers && activeLeads <= plan.maxActiveLeads);
}

type Cell = boolean | string;
export const COMPARISON: { group: string; rows: { label: string; values: [Cell, Cell, Cell] }[] }[] = [
  {
    group: "Plan limits",
    rows: [
      { label: "Number of users", values: ["1", "Up to 5", "Up to 15"] },
      { label: "Active leads", values: ["500", "2,500", "10,000"] },
    ],
  },
  {
    group: "Lead management",
    rows: [
      { label: "Centralized lead management", values: [true, true, true] },
      { label: "Sales pipeline", values: [true, true, true] },
      { label: "Follow-up reminders", values: [true, true, true] },
      { label: "Contact history", values: [true, true, true] },
      { label: "Advanced pipeline", values: [false, true, true] },
      { label: "Custom statuses", values: [false, false, true] },
    ],
  },
  {
    group: "Team & automation",
    rows: [
      { label: "Lead assignment", values: [false, true, true] },
      { label: "Agent performance", values: [false, true, true] },
      { label: "Automation", values: [false, "Basic", "Advanced"] },
      { label: "Custom assignment rules", values: [false, false, true] },
    ],
  },
  {
    group: "Reporting & support",
    rows: [
      { label: "Lead source reporting", values: [false, true, true] },
      { label: "Advanced analytics", values: [false, false, true] },
      { label: "Priority support", values: [false, false, true] },
    ],
  },
];
