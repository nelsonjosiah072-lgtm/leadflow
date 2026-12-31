import type { ReactNode } from "react";
import { BarChart3, CalendarClock, Check, Contact, KanbanSquare, Search, Users, Workflow } from "lucide-react";
import { AGENTS } from "@/data/agents";
import { LEADS_BY_SOURCE, PIPELINE_TOTALS, STAGE_COLORS } from "@/data/dashboard-stats";
import { STATUSES } from "@/data/types";
import { InitialsAvatar, StatusBadge } from "@/components/shared/badges";
import { Container, SectionHeading } from "./section";
import { cn } from "@/lib/utils";

function MiniLeads() {
  const rows = [
    { n: "Olivia Bennett", s: "Website", st: "New" as const },
    { n: "Marcus Lee", s: "Zillow", st: "Contacted" as const },
    { n: "Priya Shah", s: "Referral", st: "Qualified" as const },
  ];
  return (
    <div className="rounded-xl border border-line bg-white p-3">
      <div className="mb-2 flex h-7 items-center gap-1.5 rounded-md border border-line bg-canvas px-2 text-[11px] text-ink-muted">
        <Search className="size-3" /> Search by name, source, tag…
      </div>
      <ul className="divide-y divide-line">
        {rows.map((r) => (
          <li key={r.n} className="flex items-center justify-between gap-2 py-1.5">
            <div className="min-w-0">
              <p className="truncate text-[12px] font-medium text-navy">{r.n}</p>
              <p className="text-[10.5px] text-ink-muted">{r.s}</p>
            </div>
            <StatusBadge status={r.st} className="text-[10px]" />
          </li>
        ))}
      </ul>
    </div>
  );
}

function MiniPipeline() {
  return (
    <div className="grid grid-cols-5 gap-1.5">
      {STATUSES.map((s) => (
        <div key={s} className="rounded-lg border border-line bg-white p-1.5">
          <p className="truncate text-[9.5px] font-medium text-ink-muted">{s}</p>
          <p className="tabular text-[13px] font-semibold text-navy">{PIPELINE_TOTALS[s]}</p>
          <div className="mt-1.5 space-y-1">
            {Array.from({ length: s === "Contacted" ? 3 : s === "Appointment" ? 1 : 2 }).map((_, i) => (
              <span key={i} className="block h-3 rounded-[3px]" style={{ backgroundColor: STAGE_COLORS[s], opacity: 0.18 + i * 0.12 }} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function MiniFollowUps() {
  const items = [
    { t: "Call Olivia Bennett", d: "Today · 10:00", tone: "text-ink" },
    { t: "Send listings to Ava Johnson", d: "Overdue", tone: "text-red-600" },
    { t: "Confirm showing — Hannah Kim", d: "Tomorrow", tone: "text-ink" },
  ];
  return (
    <ul className="space-y-1.5">
      {items.map((it, i) => (
        <li key={it.t} className="flex items-center gap-2 rounded-lg border border-line bg-white px-2.5 py-2">
          <span className={cn("inline-flex size-4 items-center justify-center rounded-[5px] border", i === 2 ? "border-success bg-success" : "border-slate-300")}>
            {i === 2 && <Check className="size-3 text-white" />}
          </span>
          <span className="min-w-0 flex-1 truncate text-[11.5px] font-medium text-navy">{it.t}</span>
          <span className={cn("text-[10.5px] font-medium", it.tone)}>{it.d}</span>
        </li>
      ))}
    </ul>
  );
}

function MiniTeam() {
  return (
    <ul className="space-y-2 rounded-xl border border-line bg-white p-3">
      {AGENTS.slice(1, 5).map((a) => (
        <li key={a.id} className="flex items-center gap-2">
          <InitialsAvatar initials={a.initials} color={a.color} className="size-6 text-[9px] ring-0" />
          <span className="w-24 truncate text-[11.5px] text-navy">{a.name}</span>
          <span className="h-1.5 flex-1 rounded-full bg-slate-100">
            <span className="block h-full rounded-full bg-navy" style={{ width: `${(a.metrics.assigned / 62) * 100}%` }} />
          </span>
          <span className="tabular text-[11px] text-ink-muted">{a.metrics.assigned}</span>
        </li>
      ))}
    </ul>
  );
}

function MiniReports() {
  const max = Math.max(...LEADS_BY_SOURCE.map((l) => l.leads));
  return (
    <div className="flex h-[118px] items-end gap-2 rounded-xl border border-line bg-white p-3">
      {LEADS_BY_SOURCE.map((l, i) => (
        <div key={l.source} className="flex flex-1 flex-col items-center gap-1">
          <span className="w-full rounded-t-[4px]" style={{ height: `${(l.leads / max) * 70}px`, backgroundColor: i === 0 ? "#3B82F6" : "#CBD5E1" }} />
          <span className="w-full truncate text-center text-[9px] text-ink-muted">{l.source.replace(" Ads", "")}</span>
        </div>
      ))}
    </div>
  );
}

function MiniAutomation() {
  return (
    <div className="space-y-1.5 rounded-xl border border-dashed border-slate-300 bg-white p-3">
      {[
        ["When", "New lead from Website"],
        ["Then", "Assign to next agent (round-robin)"],
        ["And", "Create task: intro call in 24h"],
      ].map(([k, v]) => (
        <div key={k} className="flex items-center gap-2 text-[11.5px]">
          <span className="w-9 shrink-0 rounded bg-slate-100 py-0.5 text-center text-[10px] font-semibold text-ink-muted">{k}</span>
          <span className="truncate text-navy">{v}</span>
        </div>
      ))}
    </div>
  );
}

const FEATURES: { icon: typeof Contact; title: string; copy: string; availability: string; bullets: string[]; preview: ReactNode; wide?: boolean; concept?: boolean }[] = [
  {
    icon: Contact,
    title: "Centralized Lead Management",
    copy: "Keep every prospect organized in one place.",
    availability: "Real contacts, notes, stages and contact history are available privately. Source and tag examples shown here belong to the sample dashboard.",
    bullets: ["Contact profiles", "Lead source tracking", "Contact information", "Lead status", "Tags", "Notes", "Search and filtering", "Contact history"],
    preview: <MiniLeads />,
    wide: true,
  },
  {
    icon: KanbanSquare,
    title: "Sales Pipeline",
    copy: "See where every prospect stands in your sales process.",
    availability: "Update real lead stages in your private workspace. The board and counts shown here are fictional examples.",
    bullets: ["New", "Contacted", "Qualified", "Appointment", "Converted"],
    preview: <MiniPipeline />,
  },
  {
    icon: CalendarClock,
    title: "Follow-Up Management",
    copy: "Stay organized and make sure important prospects receive attention.",
    availability: "Sample tasks stay local. The private workspace supports permission-based stage-change emails and scheduled enquiry updates after a logged contact.",
    bullets: ["Follow-up reminders", "Upcoming tasks", "Overdue follow-ups", "Contact notes", "Activity timeline", "Next action tracking"],
    preview: <MiniFollowUps />,
  },
  {
    icon: Users,
    title: "Team Management",
    copy: "Understand who is handling each opportunity.",
    availability: "The preview uses fictional agents. In the real workspace, company managers invite agents and read company-only follow-up activity; agents edit only their own leads. Automatic assignment and shared lead editing are not available.",
    bullets: ["Agent assignments", "Agent profiles", "Lead distribution", "Workload visibility", "Agent activity", "Team performance overview"],
    preview: <MiniTeam />,
  },
  {
    icon: BarChart3,
    title: "Reporting and Analytics",
    copy: "Understand how your leads move through the sales process.",
    availability: "Charts and portfolio metrics are illustrative, not connected to your real records. The private workspace prioritizes your own leads instead.",
    bullets: ["Lead source breakdown", "Pipeline distribution", "Conversion overview", "Agent activity", "Lead trends", "Follow-up performance"],
    preview: <MiniReports />,
  },
  {
    icon: Workflow,
    title: "Workflow Automation",
    copy: "Reduce repetitive administrative work.",
    availability: "These assignment rules and workflow controls are proposed. Permission-based immediate and scheduled emails are available separately in the private workspace; SMS and external CRM integrations are not.",
    bullets: ["Automatic lead assignment", "Task creation", "Follow-up notifications", "Reminder workflows", "Assignment rules"],
    preview: <MiniAutomation />,
    wide: true,
    concept: true,
  },
];

export function Features() {
  return (
    <section id="features" className="py-20 sm:py-28" data-testid="features-section">
      <Container>
        <SectionHeading
          eyebrow="Features"
          title="A Clearer View of Your Real Estate Leads."
          copy="Manage your own real leads in the private workspace. These fictional previews also illustrate team and reporting concepts; each section explains what is available today."
        />
        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <article
              key={f.title}
              data-testid={`feature-card-${i + 1}`}
              className={cn(
                "group flex flex-col rounded-2xl border border-line bg-white p-6 shadow-card transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-float",
                f.wide && "lg:col-span-2",
              )}
            >
              <div className={cn("flex flex-1 flex-col gap-6", f.wide && "lg:flex-row lg:items-start")}>
                <div className={cn("flex-1", f.wide && "lg:max-w-[46%]")}>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex size-9 items-center justify-center rounded-[10px] bg-brand-tint text-brand-strong">
                      <f.icon className="size-[18px]" />
                    </span>
                    {f.concept && (
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 ring-1 ring-amber-200" data-testid={`feature-concept-label-${i + 1}`}>
                        Proposed concept
                      </span>
                    )}
                  </div>
                  <h3 className="mt-4 text-lg font-semibold" data-testid={`feature-title-${i + 1}`}>{f.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-ink-muted" data-testid={`feature-description-${i + 1}`}>{f.copy}</p>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {f.bullets.map((b, bulletIndex) => (
                      <li key={b} className="rounded-md border border-line bg-canvas px-2 py-0.5 text-[12px] text-ink" data-testid={`feature-example-${i + 1}-${bulletIndex + 1}`}>
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className={cn("mt-auto rounded-xl bg-canvas p-3 ring-1 ring-line", f.wide && "lg:mt-0 lg:flex-1")}>
                  <p className="mb-2 text-[10px] font-medium tracking-wide text-ink-muted uppercase" data-testid={`feature-preview-label-${i + 1}`}>Fictional sample preview</p>
                  {f.preview}
                </div>
              </div>
              <p className="mt-4 border-t border-line pt-4 text-[12px] leading-relaxed text-ink-muted" data-testid={`feature-availability-${i + 1}`}>{f.availability}</p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
