import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Search, SlidersHorizontal, ArrowUpRight } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AgentAvatar, StatusBadge } from "@/components/shared/badges";
import { agentById } from "@/data/agents";
import { SOURCES, STATUSES } from "@/data/types";
import type { Lead } from "@/data/types";

export const selectClass = "h-10 max-w-full rounded-lg border border-line bg-white px-3 text-sm text-navy outline-none transition-colors hover:border-slate-400 focus-visible:ring-2 focus-visible:ring-brand";
type SortKey = "name" | "email" | "phone" | "source" | "agentId" | "status" | "lastContact";
const COLUMNS: { key: SortKey; label: string }[] = [{ key: "name", label: "Name" }, { key: "email", label: "Email" }, { key: "phone", label: "Phone" }, { key: "source", label: "Lead Source" }, { key: "agentId", label: "Assigned Agent" }, { key: "status", label: "Status" }, { key: "lastContact", label: "Last Contact" }];

export function LeadsTable({ leads, onOpen, onSearch, guidedLeadId }: { leads: Lead[]; onOpen: (id: string) => void; onSearch?: (query: string) => void; guidedLeadId?: string }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [source, setSource] = useState("");
  const [sort, setSort] = useState<SortKey>("name");
  const [ascending, setAscending] = useState(true);
  const [page, setPage] = useState(0);
  const size = 8;
  const filtered = useMemo(() => leads.filter((lead) => {
    const query = search.trim().toLowerCase();
    return (!status || lead.status === status) && (!source || lead.source === source) && `${lead.name} ${lead.email} ${lead.phone} ${lead.interest} ${lead.tags.join(" ")}`.toLowerCase().includes(query);
  }).sort((a, b) => {
    const x = sort === "agentId" ? agentById(a.agentId).name : a[sort];
    const y = sort === "agentId" ? agentById(b.agentId).name : b[sort];
    return x.localeCompare(y) * (ascending ? 1 : -1);
  }), [leads, search, status, source, sort, ascending]);
  const currentPage = Math.min(page, Math.max(0, Math.ceil(filtered.length / size) - 1));
  const resetFilters = () => { setSearch(""); onSearch?.(""); setSource(""); setStatus(""); setPage(0); };

  return <section className="overflow-hidden rounded-xl border border-line bg-white shadow-card" data-testid="leads-table-panel">
    <div className="flex flex-col gap-3 border-b border-line p-5 sm:flex-row sm:items-center">
      <div className="relative flex-1"><Search className="absolute top-3 left-3 size-4 text-ink-muted" /><Input className="h-10 bg-white pl-9" placeholder="Search names, emails, interests…" aria-label="Search leads" value={search} onChange={(e) => { setSearch(e.target.value); onSearch?.(e.target.value); setPage(0); }} data-tour-highlight={!!guidedLeadId && !search} data-testid="lead-search" /></div>
      <div className="flex flex-wrap gap-2"><select className={selectClass} value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }} aria-label="Filter by status" data-testid="lead-filter-status"><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <select className={selectClass} value={source} onChange={(e) => { setSource(e.target.value); setPage(0); }} aria-label="Filter by lead source" data-testid="lead-filter-source"><option value="">All sources</option>{SOURCES.map((s) => <option key={s}>{s}</option>)}</select>
        {(search || status || source) && <Button variant="ghost" onClick={resetFilters} data-testid="lead-clear-filters">Clear</Button>}
      </div>
    </div>
    <div className="overflow-x-auto" data-testid="lead-table-scroll"><table className="w-full min-w-[1180px] text-left text-sm" data-testid="lead-table">
      <thead className="bg-slate-50/80"><tr>{COLUMNS.map((col) => <th key={col.key} scope="col" aria-sort={sort === col.key ? ascending ? "ascending" : "descending" : "none"} className="px-5 py-3 font-medium text-ink-muted"><button className="inline-flex items-center gap-1.5 rounded py-1 text-xs transition-colors hover:text-brand" data-testid={`lead-sort-${col.key.toLowerCase()}`} onClick={() => { if (sort === col.key) setAscending(!ascending); else { setSort(col.key); setAscending(true); } setPage(0); }}>{col.label}{sort === col.key ? ascending ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" /> : <ArrowUpDown className="size-3 opacity-50" />}</button></th>)}<th className="px-5 py-3 text-xs font-medium text-ink-muted" data-testid="lead-actions-heading">Actions</th></tr></thead>
      <tbody className="divide-y divide-line">{filtered.slice(currentPage * size, (currentPage + 1) * size).map((lead) => <tr key={lead.id} className="transition-colors hover:bg-blue-50/40" data-testid={`lead-row-${lead.id.toLowerCase()}`}>
        <td className="px-5 py-4"><button onClick={() => onOpen(lead.id)} className="rounded whitespace-nowrap text-left font-medium text-navy hover:text-brand" data-tour-highlight={guidedLeadId === lead.id && !!search} data-testid={`lead-open-${lead.id.toLowerCase()}`}>{lead.name}<span className="mt-1 block text-[11px] font-normal text-ink-muted">{lead.tags[0]}</span></button></td>
        <td className="px-5 py-4 text-xs" data-testid={`lead-email-${lead.id.toLowerCase()}`}>{lead.email}</td><td className="whitespace-nowrap px-5 py-4 text-xs" data-testid={`lead-phone-${lead.id.toLowerCase()}`}>{lead.phone}</td>
        <td className="whitespace-nowrap px-5 py-4 text-xs" data-testid={`lead-source-${lead.id.toLowerCase()}`}>{lead.source}</td>
        <td className="px-5 py-4"><div className="flex items-center gap-2 whitespace-nowrap text-xs" data-testid={`lead-agent-${lead.id.toLowerCase()}`}><AgentAvatar id={lead.agentId} className="size-6 text-[9px]" />{agentById(lead.agentId).name}</div></td>
        <td className="px-5 py-4"><StatusBadge status={lead.status} testId={`lead-status-${lead.id.toLowerCase()}`} /></td>
        <td className="whitespace-nowrap px-5 py-4 text-xs text-ink-muted" data-testid={`lead-contact-${lead.id.toLowerCase()}`}>{format(new Date(lead.lastContact), "MMM d, h:mm a")}</td>
        <td className="px-5 py-4"><Button size="icon-sm" variant="ghost" aria-label={`Open ${lead.name}`} onClick={() => onOpen(lead.id)} data-testid={`lead-action-${lead.id.toLowerCase()}`}><ArrowUpRight className="size-4" /></Button></td>
      </tr>)}</tbody>
    </table></div>
    {!filtered.length && <div className="px-6 py-16 text-center" data-testid="lead-empty-state"><SlidersHorizontal className="mx-auto mb-3 size-8 text-slate-300" /><h3 className="font-semibold">No leads match these filters</h3><p className="mt-2 text-sm text-ink-muted">Try another name or clear your filters.</p><Button variant="outline" className="mt-5" onClick={resetFilters} data-testid="lead-empty-clear">Clear filters</Button></div>}
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3"><p className="text-xs text-ink-muted" data-testid="lead-pagination-summary">{filtered.length ? `${currentPage * size + 1}–${Math.min((currentPage + 1) * size, filtered.length)}` : "0"} of {filtered.length} fictional prospects</p><div className="flex items-center gap-2"><Button variant="outline" size="icon-sm" aria-label="Previous page" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)} data-testid="lead-page-previous"><ChevronLeft className="size-4" /></Button><span className="px-2 text-xs" data-testid="lead-page-number">Page {currentPage + 1} of {Math.max(1, Math.ceil(filtered.length / size))}</span><Button variant="outline" size="icon-sm" aria-label="Next page" disabled={(currentPage + 1) * size >= filtered.length} onClick={() => setPage(currentPage + 1)} data-testid="lead-page-next"><ChevronRight className="size-4" /></Button></div></div>
  </section>;
}