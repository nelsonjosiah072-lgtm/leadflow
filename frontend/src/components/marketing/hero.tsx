import { Link } from "react-router-dom";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { BookDemoButton } from "./book-demo-button";
import { ProductMock } from "./product-mock";
import { Container, Eyebrow } from "./section";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-14 pb-20 sm:pt-20 lg:pt-24 lg:pb-28" data-testid="hero-section">
      <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />
      <Container className="relative">
        <div className="grid items-start gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="animate-rise lg:col-span-5 lg:pt-8">
            <Eyebrow className="mb-6 inline-flex items-center gap-2">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping-soft rounded-full bg-brand" />
                <span className="relative inline-flex size-2 rounded-full bg-brand" />
              </span>
              Real estate lead management
            </Eyebrow>
            <h1
              data-testid="hero-headline"
              className="text-[42px] leading-[1.02] font-semibold tracking-[-0.035em] sm:text-[56px] lg:text-[60px]"
            >
              Stop Losing Leads. <span className="text-ink-muted">Start Closing More Deals.</span>
            </h1>
            <p className="mt-6 max-w-[34rem] text-[17.5px] leading-relaxed text-ink">
              LeadFlow helps real estate teams capture, organize, and manage every opportunity in one place — so no lead gets
              forgotten and every follow-up counts.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <BookDemoButton testId="hero-book-demo-button" size="lg" arrow />
              <Link
                to="/dashboard"
                data-testid="hero-explore-dashboard-link"
                className="group inline-flex items-center gap-1 text-[15px] font-medium text-navy underline-offset-4 hover:underline"
              >
                Explore the interactive prototype
                <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
            <p className="mt-6 max-w-md text-[14px] leading-relaxed text-ink-muted" data-testid="hero-microcopy">
              Built for real estate professionals who want to spend less time managing leads and more time closing deals.
            </p>
            <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] text-ink">
              {["Agents", "Teams", "Brokerages"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-success" /> Built for {t.toLowerCase()}
                </li>
              ))}
            </ul>
          </div>
          <div className="animate-rise [animation-delay:120ms] lg:col-span-7">
            <div className="relative lg:-mr-24 xl:-mr-40">
              <ProductMock testId="hero-dashboard-preview" />
              <div className="absolute -bottom-5 left-5 hidden items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 shadow-float sm:flex">
                <span className="inline-flex size-8 items-center justify-center rounded-lg bg-green-50">
                  <CheckCircle2 className="size-4 text-success" />
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-navy">Follow-up completed</p>
                  <p className="text-[11.5px] text-ink-muted">Priya Shah · by James Carter</p>
                </div>
              </div>
            </div>
            <p className="mt-9 text-right text-[11.5px] text-ink-muted lg:-mr-24 xl:-mr-40">Product preview · fictional demo data</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
