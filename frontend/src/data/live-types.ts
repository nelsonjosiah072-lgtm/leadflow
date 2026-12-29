export type LiveStage = "New" | "Contacted" | "Qualified" | "Appointment" | "Converted";
export const LIKELIHOODS = ["Highly likely", "Very likely", "Neutral", "Unlikely", "Highly unlikely"] as const;
export type Likelihood = (typeof LIKELIHOODS)[number];
export interface ClerkConfig { enabled: boolean; publishable_key: string; proxy_url: string }
export interface LeadFields {
  stage: LiveStage; notes: string;
  intent: "unknown" | "exploring" | "ready" | "not-interested";
  timeframe: "unknown" | "soon" | "months" | "later";
  financing: "unknown" | "ready" | "not-ready";
  engagement: "unknown" | "responsive" | "no-response";
  consent: boolean; consent_note: string; email_enabled: boolean;
}
export interface LeadCreate extends LeadFields { name: string; email: string }
export interface LeadUpdate extends LeadFields { revision: number }
export interface Priority { level: Likelihood; rank: number; reasons: string[] }
export interface LiveLead extends LeadCreate { id: string; revision: number; created_at: string; updated_at: string; priority: Priority; unsubscribed: boolean }
export interface EmailJob { id: string; lead_id: string; lead_name: string; stage: LiveStage; status: "queued" | "sending" | "accepted" | "failed" | "cancelled" | "unknown"; created_at: string; detail: string; provider_id: string | null }
export interface LiveWorkspace { leads: LiveLead[]; emails: EmailJob[]; email_configured: boolean; reply_to: string; server_time: string }
export interface ActionResult { message: string }
export interface UnsubscribeInfo { unsubscribed: boolean }