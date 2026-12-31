export type LiveStage = "New" | "Contacted" | "Qualified" | "Appointment" | "Converted";
export const LIKELIHOODS = ["Hot", "Warm", "Cold"] as const;
export type Likelihood = (typeof LIKELIHOODS)[number];
export const LEAD_SCORE_STYLES: Record<Likelihood, string> = {
  Hot: "border-red-200 bg-red-50 text-red-700",
  Warm: "border-orange-200 bg-orange-50 text-orange-700",
  Cold: "border-blue-200 bg-blue-50 text-blue-700",
};
export interface ClerkConfig { enabled: boolean; publishable_key: string; proxy_url: string }
export interface PropertyRequirements {
  currency: "USD";
  budget_min: number | null;
  budget_max: number | null;
  preferred_areas: string;
  property_type: "not-recorded" | "any" | "house" | "condo" | "townhouse" | "apartment" | "multi-family" | "land" | "commercial" | "other";
  bedrooms_min: number | null;
  bathrooms_min: number | null;
  must_haves: string;
  deal_breakers: string;
}
export const EMPTY_PROPERTY_REQUIREMENTS: PropertyRequirements = {
  currency: "USD", budget_min: null, budget_max: null, preferred_areas: "", property_type: "not-recorded",
  bedrooms_min: null, bathrooms_min: null, must_haves: "", deal_breakers: "",
};
export interface LeadFields {
  stage: LiveStage; notes: string;
  intent: "unknown" | "exploring" | "ready" | "not-interested";
  timeframe: "unknown" | "soon" | "months" | "later";
  financing: "unknown" | "ready" | "not-ready";
  engagement: "unknown" | "responsive" | "no-response";
  consent: boolean; consent_note: string; email_enabled: boolean;
  property_requirements: PropertyRequirements;
}
export interface LeadCreate extends LeadFields { name: string; email: string }
export interface LeadUpdate extends LeadFields { revision: number }
export interface Priority { level: Likelihood; rank: number; reasons: string[] }
export interface ContactPriority { score: number; urgency: "overdue" | "due-today" | "upcoming" | "unscheduled" | "excluded"; reasons: string[] }
export interface ContactRecord { id: string; kind: "call" | "meeting" | "email"; notes: string; logged_at: string; scheduled_for: string | null }
export interface ContactLogCreate { revision: number; request_id: string; kind: "call" | "meeting" | "email"; notes: string; schedule_next: boolean; delay_days: 1 | 2 | 3 | 7 }
export interface NextContactUpdate { revision: number; due_at: string | null }
export interface SchedulerStatus { configured: boolean; last_run_at: string | null; last_run_status: string }
export interface CronEnvelope { event: "schedule.triggered"; schedule_id: string; run_id: string; dispatch_time: string; job_id?: string | null; data?: null }
export interface CronAck { accepted: boolean; duplicate: boolean }
export interface LiveLead extends LeadCreate { id: string; revision: number; created_at: string; updated_at: string; priority: Priority; unsubscribed: boolean; last_contact_at: string | null; next_contact_at: string | null; contact_history: ContactRecord[]; contact_priority: ContactPriority }
export interface EmailJob { id: string; lead_id: string; lead_name: string; stage: LiveStage; status: "scheduled" | "queued" | "sending" | "accepted" | "failed" | "cancelled" | "unknown"; created_at: string; detail: string; provider_id: string | null; kind: "stage-change" | "scheduled-followup"; due_at: string | null; accepted_at: string | null }
export interface LiveWorkspace { leads: LiveLead[]; emails: EmailJob[]; email_configured: boolean; reply_to: string; server_time: string; scheduler: SchedulerStatus }
export interface ActionResult { message: string }
export interface UnsubscribeInfo { unsubscribed: boolean }