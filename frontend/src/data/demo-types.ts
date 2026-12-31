export type DemoDeliveryStatus = "pending" | "sending" | "accepted" | "failed" | "unknown";
export interface DemoContext { authenticated: boolean; email: string | null; email_configured: boolean }
export interface DemoEnquiryCreate { request_id: string; full_name: string; company: string; agents: "Just me" | "2–5 agents" | "6–15 agents" | "16–30 agents" | "30+ agents" }
export interface DemoSendRequest { [key: string]: never }
export interface DemoReceipt { id: string; full_name: string; email: string; company: string; agents: string; notification_status: DemoDeliveryStatus; confirmation_status: DemoDeliveryStatus; can_retry: boolean; message: string }