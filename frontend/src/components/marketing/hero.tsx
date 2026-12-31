import { CheckCircle2 } from "lucide-react";
import { BookDemoButton } from "./book-demo-button";
import { ProductMock } from "./product-mock";
import { Container, Eyebrow } from "./section";
import { ExperienceAccess } from "./experience-access";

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
            <p className="mt-6 max-w-[34rem] text-[17.5px] leading-relaxed text-ink" data-testid="hero-description">
              Organize real enquiries, see which prospects need attention, and keep permission-based follow-ups on track in your private workspace.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <BookDemoButton testId="hero-book-demo-button" size="lg" arrow />
            </div>
            <p className="mt-3 max-w-md text-[12px] leading-relaxed text-ink-muted" data-testid="hero-microcopy">
              Send a real demo enquiry with a verified email. A meeting time is arranged separately.
            </p>
            <ExperienceAccess idPrefix="hero" className="mt-6" />
          </div>
          <div className="animate-rise [animation-delay:120ms] lg:col-span-7">
            <div className="relative lg:-mr-24 xl:-mr-40">
              <ProductMock testId="hero-dashboard-preview" />
              <div className="absolute -bottom-5 left-5 hidden items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 shadow-float sm:flex">
                <span className="inline-flex size-8 items-center justify-center rounded-lg bg-green-50">
                  <CheckCircle2 className="size-4 text-success" />
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-navy" data-testid="hero-sample-follow-up-title">Sample follow-up completed</p>
                  <p className="text-[11.5px] text-ink-muted" data-testid="hero-sample-follow-up-contact">Priya Shah · by James Carter</p>
                </div>
              </div>
            </div>
            <p className="mt-9 text-right text-[11.5px] text-ink-muted lg:-mr-24 xl:-mr-40" data-testid="hero-preview-disclosure">Public sample dashboard · fictional demo data</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
