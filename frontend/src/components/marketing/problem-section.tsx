import { ClipboardX, EyeOff, Inbox, TimerOff } from "lucide-react";
import { Container, SectionHeading } from "./section";

const PROBLEMS = [
  {
    icon: Inbox,
    title: "Scattered Leads",
    copy: "Your prospects come from websites, referrals, ads, and listing platforms. Keeping everything organized across different tools wastes valuable time.",
  },
  {
    icon: TimerOff,
    title: "Missed Follow-Ups",
    copy: "Without a consistent follow-up process, promising prospects can go days without hearing from your team.",
  },
  {
    icon: EyeOff,
    title: "No Team Visibility",
    copy: "When leads are spread across different systems, it becomes difficult to see who is handling each opportunity.",
  },
  {
    icon: ClipboardX,
    title: "Manual Lead Management",
    copy: "Spreadsheets, emails, and disconnected tools make it harder to keep your sales process organized.",
  },
];

export function ProblemSection() {
  return (
    <section className="border-y border-line bg-white py-20 sm:py-28" data-testid="problem-section">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="The problem"
              title="Your Next Client Shouldn't Get Lost in Your Inbox."
              copy="When leads come from different places, keeping everything organized becomes difficult. Important follow-ups get missed, agents lose track of prospects, and opportunities slip away."
            />
          </div>
          <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:col-span-7">
            {PROBLEMS.map((p, i) => (
              <article
                key={p.title}
                data-testid={`problem-card-${i + 1}`}
                className="group bg-white p-7 transition-colors duration-200 hover:bg-slate-50/70"
              >
                <span className="inline-flex size-10 items-center justify-center rounded-xl border border-line bg-canvas text-navy transition-colors group-hover:border-red-200 group-hover:bg-red-50 group-hover:text-red-600">
                  <p.icon className="size-[18px]" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{p.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{p.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
