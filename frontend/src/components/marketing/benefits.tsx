import { Compass, FolderKanban, LineChart, UsersRound } from "lucide-react";
import { Container, SectionHeading } from "./section";

const BENEFITS = [
  { icon: FolderKanban, title: "Stay Organized", copy: "Keep contact information, lead status, and communication history in one place." },
  { icon: Compass, title: "Respond With Confidence", copy: "See which prospects need attention and what your next action should be." },
  { icon: UsersRound, title: "Keep Your Team Aligned", copy: "Know who owns each lead and understand what is happening across your team." },
  { icon: LineChart, title: "Understand Your Pipeline", copy: "Get a clearer picture of lead activity, opportunities, and team performance." },
];

export function Benefits() {
  return (
    <section id="benefits" className="py-20 sm:py-28" data-testid="benefits-section">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
            <SectionHeading eyebrow="Benefits" title="Spend Less Time Managing Leads. More Time Growing Your Business." />
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
            {BENEFITS.map((b, i) => (
              <article
                key={b.title}
                data-testid={`benefit-card-${i + 1}`}
                className="group rounded-2xl border border-line bg-white p-7 shadow-card transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-slate-300"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-navy text-white">
                    <b.icon className="size-[18px]" />
                  </span>
                  <span className="tabular text-sm font-medium text-slate-300">0{i + 1}</span>
                </div>
                <h3 className="mt-6 text-lg font-semibold">{b.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{b.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
