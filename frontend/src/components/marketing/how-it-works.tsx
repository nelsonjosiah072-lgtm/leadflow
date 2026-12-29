import { Bell, Building2, CalendarClock, Globe, Megaphone, MousePointerClick, Tag, UserCheck, Users } from "lucide-react";
import { Container, SectionHeading } from "./section";
import { StatusBadge } from "@/components/shared/badges";

const SOURCES = [
  { icon: Globe, label: "Website" },
  { icon: Building2, label: "Zillow" },
  { icon: Users, label: "Referrals" },
  { icon: Megaphone, label: "Facebook Ads" },
  { icon: MousePointerClick, label: "Google Ads" },
];

function StepNumber({ n }: { n: number }) {
  return (
    <span className="relative z-10 inline-flex size-10 items-center justify-center rounded-full border border-line bg-white text-sm font-semibold text-navy shadow-card">
      0{n}
    </span>
  );
}

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-y border-line bg-white py-20 sm:py-28" data-testid="how-it-works-section">
      <Container>
        <SectionHeading
          eyebrow="How it works"
          title="A Simpler Way to Manage Every Lead."
          copy="A fictional workflow preview. In your private workspace, add individual enquiries, review readiness and organize permission-based follow-ups."
        />

        <div className="relative mt-16 grid gap-10 lg:grid-cols-3 lg:gap-8">
          {/* connector */}
          <div className="pointer-events-none absolute top-5 right-[16%] left-[16%] hidden h-px bg-[linear-gradient(to_right,#CBD5E1_50%,transparent_50%)] bg-[length:8px_1px] lg:block" />
          <div className="pointer-events-none absolute top-0 bottom-0 left-5 w-px bg-[linear-gradient(to_bottom,#CBD5E1_50%,transparent_50%)] bg-[length:1px_8px] lg:hidden" />

          {/* Step 1 */}
          <article className="relative pl-16 lg:pl-0" data-testid="how-step-1">
            <div className="absolute top-0 left-0 lg:static">
              <StepNumber n={1} />
            </div>
            <h3 className="text-xl font-semibold lg:mt-6">Capture</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">Bring your prospects into one centralized workspace.</p>
            <div className="mt-6 rounded-2xl border border-line bg-canvas p-4">
              <ul className="flex flex-wrap gap-2">
                {SOURCES.map((s) => (
                  <li key={s.label} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[12.5px] font-medium text-navy">
                    <s.icon className="size-3.5 text-ink-muted" />
                    {s.label}
                  </li>
                ))}
              </ul>
              <div className="my-3 flex items-center gap-2 text-[11px] text-ink-muted">
                <span className="h-px flex-1 bg-line" /> into one inbox <span className="h-px flex-1 bg-line" />
              </div>
              <div className="flex items-center gap-2.5 rounded-lg border border-line bg-white px-3 py-2.5">
                <span className="inline-flex size-7 items-center justify-center rounded-md bg-brand-tint text-brand-strong">
                  <Users className="size-3.5" />
                </span>
                <span className="text-[13px] font-semibold text-navy">All leads</span>
                <span className="tabular ml-auto text-[13px] font-semibold text-navy">248</span>
              </div>
              <p className="mt-3 text-[11.5px] text-ink-muted" data-testid="how-capture-disclosure">Sample sources and counts — no live imports or integrations.</p>
            </div>
          </article>

          {/* Step 2 */}
          <article className="relative pl-16 lg:pl-0" data-testid="how-step-2">
            <div className="absolute top-0 left-0 lg:static">
              <StepNumber n={2} />
            </div>
            <h3 className="text-xl font-semibold lg:mt-6">Organize</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-muted" data-testid="how-organize-description">
              Update real lead stages and notes privately. Team assignments shown below are fictional examples, not shared account access.
            </p>
            <div className="mt-6 space-y-2 rounded-2xl border border-line bg-canvas p-4">
              <div className="rounded-lg border border-line bg-white p-3">
                <div className="flex items-center justify-between">
                  <p className="text-[13px] font-semibold text-navy">Marcus Lee</p>
                  <StatusBadge status="Qualified" />
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11.5px]">
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-ink">
                    <UserCheck className="size-3" /> Sarah Mitchell
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-ink">
                    <Tag className="size-3" /> Relocating
                  </span>
                </div>
                <p className="mt-2.5 border-t border-line pt-2.5 text-[12px] text-ink-muted">Note: Moving from Chicago in August. Wants North Loop.</p>
              </div>
            </div>
          </article>

          {/* Step 3 */}
          <article className="relative pl-16 lg:pl-0" data-testid="how-step-3">
            <div className="absolute top-0 left-0 lg:static">
              <StepNumber n={3} />
            </div>
            <h3 className="text-xl font-semibold lg:mt-6">Follow Up</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-muted" data-testid="how-follow-up-description">
              These sample reminders send nothing. In the private workspace, log a real contact to schedule the next permission-based enquiry email.
            </p>
            <div className="mt-6 space-y-2 rounded-2xl border border-line bg-canvas p-4">
              {[
                { t: "Share North Loop shortlist", d: "Tomorrow · 10:00 AM", icon: CalendarClock },
                { t: "Reminder: no contact in 24h", d: "Grace Nguyen", icon: Bell },
              ].map((r) => (
                <div key={r.t} className="flex items-center gap-2.5 rounded-lg border border-line bg-white px-3 py-2.5">
                  <r.icon className="size-4 text-brand" />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-navy">{r.t}</p>
                    <p className="text-[11.5px] text-ink-muted">{r.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </article>
        </div>
      </Container>
    </section>
  );
}
