import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { ProductMock } from "./product-mock";
import { Container, SectionHeading } from "./section";

export function ProductShowcase() {
  return (
    <section className="relative overflow-hidden bg-navy py-20 text-white sm:py-28" data-testid="showcase-section">
      <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:44px_44px] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
      <Container className="relative">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-2xl [&_h2]:text-white [&_p]:text-slate-300">
            <SectionHeading
              eyebrow="Public sample dashboard"
              title="A Clear View of Every Opportunity."
              copy="Explore fictional leads, follow-ups, a sample pipeline and illustrative team activity. These previews are separate from your private records."
            />
          </div>
          <Link
            to="/dashboard"
            data-testid="showcase-open-dashboard-link"
            className="group inline-flex shrink-0 items-center gap-1.5 rounded-[10px] border border-white/15 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
          >
            Explore sample dashboard
            <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
        <div className="mt-14 rounded-[20px] bg-white/5 p-2 ring-1 ring-white/10 sm:p-3">
          <ProductMock withSidebar testId="showcase-dashboard-mock" className="border-white/10" />
        </div>
        <p className="mt-4 text-center text-[12px] text-slate-400" data-testid="showcase-sample-disclosure">Fictional demo data · browser-local edits · no emails sent</p>
      </Container>
    </section>
  );
}
