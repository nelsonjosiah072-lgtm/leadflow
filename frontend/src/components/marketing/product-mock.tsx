import {
  BarChart3,
  Bell,
  CalendarCheck2,
  CheckCircle2,
  ClipboardList,
  KanbanSquare,
  LayoutDashboard,
  RefreshCw,
  Search,
  Settings,
  UserPlus,
  Users,
  Workflow,
} from "lucide-react";
import { AGENTS } from "@/data/agents";
import { OVERVIEW_STATS, PIPELINE_TOTALS, RECENT_ACTIVITY, STAGE_COLORS } from "@/data/dashboard-stats";
import { STATUSES } from "@/data/types";
import { InitialsAvatar } from "@/components/shared/badges";
import { LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

const SIDEBAR = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "All Leads", icon: Users },
  { label: "Pipeline", icon: KanbanSquare },
  { label: "Follow-Ups", icon: CalendarCheck2 },
  { label: "Team", icon: UserPlus },
  { label: "Automation", icon: Workflow },
  { label: "Reports", icon: BarChart3 },
  { label: "Settings", icon: Settings },
];

const ACTIVITY_ICON = {
  new: { icon: UserPlus, cls: "bg-blue-50 text-blue-600" },
  assigned: { icon: Users, cls: "bg-slate-100 text-navy" },
  followup: { icon: CheckCircle2, cls: "bg-green-50 text-green-600" },
  status: { icon: RefreshCw, cls: "bg-indigo-50 text-indigo-600" },
  appointment: { icon: CalendarCheck2, cls: "bg-amber-50 text-amber-600" },
} as const;

const UPCOMING = [
  { name: "Olivia Bennett", task: "Intro call", agent: AGENTS[1], due: "Today, 10:00 AM", overdue: false },
  { name: "Ava Johnson", task: "Send listings", agent: AGENTS[0], due: "2 days overdue", overdue: true },
  { name: "Hannah Kim", task: "Confirm showing", agent: AGENTS[4], due: "Tomorrow, 1:30 PM", overdue: false },
  { name: "Priya Shah", task: "Review pre-approval", agent: AGENTS[2], due: "Thu, 9:00 AM", overdue: false },
];

export function ProductMock({ withSidebar = false, className, testId }: { withSidebar?: boolean; className?: string; testId?: string }) {
  const total = Object.values(PIPELINE_TOTALS).reduce((a, b) => a + b, 0);
  return (
    <div
      data-testid={testId}
      className={cn("overflow-hidden rounded-2xl border border-line bg-white shadow-float", className)}
      aria-label="LeadFlow dashboard preview with illustrative data"
      role="img"
    >
      {/* window chrome */}
      <div className="flex items-center gap-3 border-b border-line bg-slate-50/80 px-4 py-2.5">
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-slate-300" />
          <span className="size-2.5 rounded-full bg-slate-300" />
          <span className="size-2.5 rounded-full bg-slate-300" />
        </div>
        <div className="mx-auto flex h-6 w-full max-w-xs items-center justify-center gap-1.5 rounded-md border border-line bg-white text-[11px] text-ink-muted">
          app.leadflow.example/overview
        </div>
        <span className="hidden text-[10px] font-medium tracking-wide text-ink-muted uppercase sm:block">Demo data</span>
      </div>

      <div className="flex">
        {withSidebar && (
          <aside className="hidden w-[188px] shrink-0 border-r border-line bg-white p-3 lg:block">
            <div className="mb-4 flex items-center gap-2 px-2 pt-1">
              <LogoMark className="size-6 rounded-md" />
              <span className="text-sm font-semibold text-navy">LeadFlow</span>
            </div>
            <ul className="space-y-0.5">
              {SIDEBAR.map((s, i) => (
                <li
                  key={s.label}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] font-medium",
                    i === 0 ? "bg-brand-tint text-blue-700" : "text-ink-muted",
                  )}
                >
                  <s.icon className="size-3.5" />
                  {s.label}
                  {s.label === "Follow-Ups" && (
                    <span className="ml-auto rounded-full bg-amber-100 px-1.5 text-[10px] font-semibold text-amber-700">12</span>
                  )}
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-lg border border-line p-2.5">
              <p className="text-[11px] font-semibold text-navy">Anderson Realty Group</p>
              <p className="text-[10.5px] text-ink-muted">5 agents · Minneapolis</p>
            </div>
          </aside>
        )}

        <div className="min-w-0 flex-1 bg-canvas/60 p-4 sm:p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <p className="text-[15px] font-semibold text-navy sm:text-base">Good morning, Michael.</p>
              <p className="text-[12px] text-ink-muted">Here's what's happening with your leads today.</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden h-7 items-center gap-1.5 rounded-md border border-line bg-white px-2 text-[11px] text-ink-muted sm:flex">
                <Search className="size-3" /> Search leads
              </div>
              <span className="relative inline-flex size-7 items-center justify-center rounded-md border border-line bg-white">
                <Bell className="size-3.5 text-ink" />
                <span className="absolute top-1 right-1 size-1.5 rounded-full bg-brand" />
              </span>
              <InitialsAvatar initials="MA" color="#101C31" className="size-7 ring-0" />
            </div>
          </div>

          {/* stats */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {OVERVIEW_STATS.map((s, i) => (
              <div key={s.key} className={cn("rounded-xl border border-line bg-white p-3", i === 0 && "col-span-2 sm:col-span-1")}>
                <p className="text-[11px] font-medium text-ink-muted">{s.label}</p>
                <p className="tabular mt-1 text-xl font-semibold tracking-tight text-navy">{s.value}</p>
                <p className={cn("mt-0.5 text-[10.5px] font-medium", s.key === "followups" ? "text-amber-600" : "text-green-600")}>{s.trend}</p>
              </div>
            ))}
          </div>

          {/* pipeline */}
          <div className="mt-2.5 rounded-xl border border-line bg-white p-3.5">
            <div className="mb-2.5 flex items-center justify-between">
              <p className="text-[12px] font-semibold text-navy">Sales pipeline</p>
              <p className="text-[11px] text-ink-muted">{total} leads</p>
            </div>
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-100">
              {STATUSES.map((st) => (
                <span key={st} style={{ width: `${(PIPELINE_TOTALS[st] / total) * 100}%`, backgroundColor: STAGE_COLORS[st] }} />
              ))}
            </div>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {STATUSES.map((st) => (
                <div key={st} className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: STAGE_COLORS[st] }} />
                    <span className="truncate text-[10.5px] text-ink-muted">{st}</span>
                  </div>
                  <p className="tabular mt-0.5 text-sm font-semibold text-navy">{PIPELINE_TOTALS[st]}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-2.5 grid gap-2.5 md:grid-cols-[1.15fr_1fr]">
            {/* activity */}
            <div className="rounded-xl border border-line bg-white p-3.5">
              <p className="mb-2 text-[12px] font-semibold text-navy">Recent activity</p>
              <ul className="space-y-2.5">
                {RECENT_ACTIVITY.map((a) => {
                  const I = ACTIVITY_ICON[a.kind];
                  return (
                    <li key={a.id} className="flex items-start gap-2.5">
                      <span className={cn("mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-md", I.cls)}>
                        <I.icon className="size-3" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-medium text-navy">{a.text}</p>
                        <p className="truncate text-[11px] text-ink-muted">{a.detail}</p>
                      </div>
                      <span className="shrink-0 text-[10.5px] text-ink-muted">{a.time}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* follow-ups + agents */}
            <div className="flex flex-col gap-2.5">
              <div className="rounded-xl border border-line bg-white p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[12px] font-semibold text-navy">Upcoming follow-ups</p>
                  <ClipboardList className="size-3.5 text-ink-muted" />
                </div>
                <ul className="divide-y divide-line">
                  {UPCOMING.map((u) => (
                    <li key={u.name} className="flex items-center gap-2.5 py-2 first:pt-0 last:pb-0">
                      <InitialsAvatar initials={u.agent.initials} color={u.agent.color} className="size-6 text-[9px] ring-0" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-medium text-navy">{u.name}</p>
                        <p className="truncate text-[10.5px] text-ink-muted">
                          {u.task} · {u.agent.name.split(" ")[0]}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-medium",
                          u.overdue ? "bg-red-50 text-red-600" : "bg-slate-100 text-ink",
                        )}
                      >
                        {u.due}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-line bg-white p-3.5">
                <p className="mb-2 text-[12px] font-semibold text-navy">Assigned agents</p>
                <ul className="space-y-1.5">
                  {AGENTS.slice(0, 4).map((a) => (
                    <li key={a.id} className="flex items-center gap-2">
                      <InitialsAvatar initials={a.initials} color={a.color} className="size-5 text-[8px] ring-0" />
                      <span className="w-[92px] truncate text-[11.5px] text-navy">{a.name}</span>
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <span className="block h-full rounded-full bg-brand" style={{ width: `${(a.metrics.assigned / 62) * 100}%` }} />
                      </span>
                      <span className="tabular w-6 text-right text-[11px] font-medium text-ink">{a.metrics.assigned}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
