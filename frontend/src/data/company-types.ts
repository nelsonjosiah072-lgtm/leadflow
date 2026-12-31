import type { Likelihood, LiveStage } from "./live-types";
export type CompanyRole = "manager" | "agent";
export interface CompanyCreate { name: string; share_existing_leads: true }
export interface CompanyInfo { id: string; name: string }
export interface CompanyMember { user_id: string; name: string; email: string; role: CompanyRole; status: "active" | "suspended"; company_id: string | null; revision: number }
export interface CompanyInvitation { id: string; company_name: string; email: string; status: "pending" | "accepted" | "revoked" | "expired"; expires_at: string; inviter_email: string }
export interface CompanyState { member: CompanyMember; company: CompanyInfo | null; invitations: CompanyInvitation[]; server_time: string }
export interface CompanyInviteCreate { email: string }
export interface CompanyInviteAccept { share_existing_leads: true }
export interface CompanyMemberRoleUpdate { role: CompanyRole; revision: number }
export interface CompanyMemberAccessUpdate { active: boolean; revision: number }
export interface CompanyMembers { roles: CompanyRole[]; users: CompanyMember[] }
export interface CompanyInvitations { invitations: CompanyInvitation[] }
export interface ManagerLead { id: string; name: string; owner_id: string; agent_name: string; stage: LiveStage; likelihood: Likelihood; last_contact_at: string | null; accepted_at: string | null; next_contact_at: string | null; needs_attention: boolean }
export interface AgentActivity { user_id: string; name: string; email: string; role: CompanyRole; status: "active" | "suspended"; lead_count: number; needs_attention: number; followed_up: number; last_contact_at: string | null }
export interface ManagerActivityEvent { id: string; lead_id: string; lead_name: string; agent_name: string; kind: string; detail: string; at: string }
export interface ManagerOverview { company: CompanyInfo; agents: AgentActivity[]; leads: ManagerLead[]; recent_activity: ManagerActivityEvent[]; total_leads: number; attention_count: number; matching_leads: number; page: number; page_size: number; server_time: string }