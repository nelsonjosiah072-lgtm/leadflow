export interface SourceCreate { name: string }
export interface SourceUpdate extends SourceCreate { revision: number }
export interface LeadSource { id: string; name: string; revision: number }
export interface SpendUpdate { month: string; amount_cents: number; revision: number }
export interface SourceSpend { source_id: string; month: string; amount_cents: number; revision: number; currency: "USD" }
export interface DealTaskInput { key: string; completed: boolean; due_date: string | null }
export interface DealTask extends DealTaskInput { title: string; completed_at: string | null }
export interface DealUpdate { revision: number; source_id: string | null; tasks: DealTaskInput[]; closing_date: string | null; commission_cents: number | null; notes: string }
export interface DealDetail { lead_id: string; revision: number; source_id: string | null; tasks: DealTask[]; closing_date: string | null; commission_cents: number | null; notes: string; updated_at: string | null }
export interface DealSummary { lead_id: string; source_id: string | null; completed_count: number; closing_completed: boolean; next_due_date: string | null; overdue_count: number }
export interface DealWorkspace { sources: LeadSource[]; deals: DealSummary[]; server_today: string; has_company: boolean }
export interface RoiRow { source_id: string | null; source_name: string; source_revision: number; closed_deals: number; commission_cents: number; missing_commission: number; spend_cents: number | null; spend_revision: number; net_cents: number | null; roi_percent: number | null }
export interface RoiReport { month: string; server_today: string; currency: "USD"; rows: RoiRow[]; closed_deals: number; commission_cents: number; spend_cents: number; missing_commission: number; missing_spend: number; unattributed_closed: number; net_cents: number | null; roi_percent: number | null }