import { Building, Building2, Quote, User, Users } from "lucide-react";
import { IllustrativeTag, InitialsAvatar } from "@/components/shared/badges";
import { Container, SectionHeading } from "./section";

const AUDIENCES = [
  { icon: User, label: "Independent Agents" },
  { icon: Users, label: "Real Estate Teams" },
  { icon: Building2, label: "Brokerages" },
  { icon: Building, label: "Growing Agencies" },
];

const METRICS = [
  { value: "248", label: "Leads Organized" },
  { value: "92%", label: "Follow-Ups Tracked" },
  { value: "5", label: "Agents Coordinated" },
  { value: "18", label: "Appointments Tracked" },
];

const TESTIMONIALS = [
  {
    name: "Michael Anderson",
    role: "Broker, Anderson Realty Group",
    initials: "MA",
    color: "#101C31",
    headline: "I finally have a clear picture of what's happening with every lead.",
    body: "Before LeadFlow, our leads were scattered across different places. Now my team has one organized system to manage prospects, assign leads, and stay on top of follow-ups.",
  },
  {
    name: "Sarah Mitchell",
    role: "Real Estate Agent, Mitchell Homes",
    initials: "SM",
    color: "#3B82F6",
    headline: "It's much easier to stay on top of my prospects.",
    body: "I can see which leads need attention, what happened during the last conversation, and what I need to do next. It makes managing my day much easier.",
  },
  {
    name: "James Carter",
    role: "Team Leader, Carter Property Group",
    initials: "JC",
    color: "#0F766E",
    headline: "I have better visibility into how our team manages leads.",
    body: "Being able to see lead assignments and pipeline progress in one place helps me understand what is happening across the team.",
  },
];

export function SocialProof() {
  return (
    <section className="py-20 sm:py-28" data-testid="social-proof-section">
      <Container>
        <SectionHeading
          eyebrow="Who it's for"
          title="More Organized Teams. Better Lead Management."
          copy="A clearer view of every lead, every agent, and every opportunity."
        />

        <ul className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4" data-testid="audience-strip">
          {AUDIENCES.map((a) => (
            <li key={a.label} className="flex items-center gap-3 bg-white px-5 py-5">
              <a.icon className="size-5 shrink-0 text-ink-muted" />
              <span className="text-[15px] font-medium text-navy">{a.label}</span>
            </li>
          ))}
        </ul>

        <div className="mt-14">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h3 className="text-base font-semibold">Inside a sample workspace</h3>
            <IllustrativeTag>Illustrative prototype figures</IllustrativeTag>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {METRICS.map((m, i) => (
              <div key={m.label} data-testid={`metric-card-${i + 1}`} className="rounded-2xl border border-line bg-white p-6 shadow-card">
                <p className="tabular text-[40px] leading-none font-semibold tracking-tight text-navy">{m.value}</p>
                <p className="mt-3 text-[14.5px] text-ink-muted">{m.label}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[12.5px] text-ink-muted">
            Figures reflect the fictional Anderson Realty Group demo workspace — not real customer results or verified performance.
          </p>
        </div>

        <div className="mt-16">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h3 className="text-base font-semibold">What a well-organized team sounds like</h3>
            <IllustrativeTag>Fictional examples for this prototype</IllustrativeTag>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <figure
                key={t.name}
                data-testid={`testimonial-card-${i + 1}`}
                className="flex flex-col rounded-2xl border border-line bg-white p-7 shadow-card transition-colors hover:border-slate-300"
              >
                <Quote className="size-5 text-brand" />
                <blockquote className="mt-4 flex-1">
                  <p className="text-[17px] leading-snug font-semibold text-navy">"{t.headline}"</p>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{t.body}</p>
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                  <InitialsAvatar initials={t.initials} color={t.color} className="size-10 text-[13px] ring-0" />
                  <div>
                    <p className="text-[14.5px] font-semibold text-navy">{t.name}</p>
                    <p className="text-[13px] text-ink-muted">{t.role}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
