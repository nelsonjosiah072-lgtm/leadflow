import { useEffect } from "react";
import { ArrowDown, Building2, ContactRound, Layers3, ListChecks, Users } from "lucide-react";
import { Navbar } from "@/components/marketing/navbar";
import { Footer } from "@/components/marketing/footer";
import { Container } from "@/components/marketing/section";
import { FinalCta } from "@/components/marketing/final-cta";
import { BookDemoButton } from "@/components/marketing/book-demo-button";

const PRINCIPLES = [
  { id: "clarity", number: "01", title: "Clarity comes first.", copy: "Contact details, lead sources, notes, and next steps belong together. The goal is a workspace where it is easy to understand what needs attention." },
  { id: "ownership", number: "02", title: "Every opportunity has an owner.", copy: "Clear assignments help agents see their responsibilities and help brokers understand how their team is managing each prospect." },
  { id: "relationships", number: "03", title: "Make more room for relationships.", copy: "Lead management should support the human side of real estate. A practical pipeline and consistent follow-up habits help keep conversations moving." },
];
const AUDIENCES = [
  { id: "agents", icon: ContactRound, title: "Independent agents", copy: "A focused place to organize contacts, track opportunities, and plan the next conversation." },
  { id: "teams", icon: Users, title: "Real estate teams", copy: "Shared visibility into lead assignments and follow-ups, so everyone knows what comes next." },
  { id: "brokerages", icon: Building2, title: "Brokerages", copy: "A clearer view of the pipeline and agent activity, without unnecessary complexity." },
];

export default function About() {
  useEffect(() => {
    const originalTitle = document.title;
    document.title = "About LeadFlow — Real Estate Lead Management";
    window.scrollTo(0, 0);
    return () => { document.title = originalTitle; };
  }, []);

  return <div className="min-h-svh overflow-x-clip bg-canvas" data-testid="about-page">
    <Navbar />
    <main>
      <section className="border-b border-line pt-16 pb-16 sm:pt-24 sm:pb-24" data-testid="about-hero">
        <Container>
          <p className="mb-6 text-xs font-semibold tracking-[0.16em] text-brand-strong uppercase" data-testid="about-eyebrow">Company / About LeadFlow</p>
          <div className="grid items-start gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
            <div>
              <h1 className="max-w-2xl text-[42px] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-[58px]" data-testid="about-headline">More clarity.<br /><span className="text-ink-muted">Fewer missed opportunities.</span></h1>
              <p className="mt-7 max-w-xl text-[18px] leading-relaxed text-ink" data-testid="about-introduction">LeadFlow is a real estate lead management concept built around one simple idea: every lead, every follow-up, and every agent should have a place in one organized workspace.</p>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink-muted" data-testid="about-purpose">The goal is to help real estate professionals spend less time piecing together information and more time building relationships with their next clients.</p>
              <BookDemoButton testId="about-hero-book-demo" size="lg" className="mt-8" arrow />
            </div>
            <aside className="rounded-2xl bg-navy p-7 shadow-float sm:p-9" aria-label="LeadFlow workflow concept" data-testid="about-workflow">
              <p className="text-[11px] font-medium tracking-[0.14em] text-slate-400 uppercase" data-testid="about-workflow-eyebrow">A simpler way to work</p>
              <h2 className="mt-3 text-[25px] leading-tight font-semibold text-white" data-testid="about-workflow-title">One workspace.<br />A clear next step.</h2>
              <div className="mt-8">
                {[
                  { id: "capture", icon: ContactRound, title: "Capture", copy: "Bring prospect information together." },
                  { id: "organize", icon: Layers3, title: "Organize", copy: "Give each lead an owner and a stage." },
                  { id: "follow-up", icon: ListChecks, title: "Follow up", copy: "Keep the next conversation in view." },
                ].map((step, index) => <div key={step.id}>
                  {index > 0 && <ArrowDown className="my-3 ml-3 size-4 text-slate-500" aria-hidden="true" />}
                  <div className="flex gap-4" data-testid={`about-workflow-step-${step.id}`}>
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-blue-300"><step.icon className="size-[18px]" aria-hidden="true" /></span>
                    <div><p className="text-sm font-medium text-white" data-testid={`about-workflow-title-${step.id}`}>{step.title}</p><p className="mt-1 text-xs leading-relaxed text-slate-400" data-testid={`about-workflow-copy-${step.id}`}>{step.copy}</p></div>
                  </div>
                </div>)}
              </div>
              <p className="mt-8 border-t border-white/10 pt-5 text-[11px] leading-relaxed text-slate-400" data-testid="about-workflow-disclaimer">Proposed product workflow — not a live integration or automated messaging service.</p>
            </aside>
          </div>
        </Container>
      </section>

      <section className="bg-white py-16 sm:py-24" data-testid="about-principles-section">
        <Container><div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
          <div><p className="text-xs font-semibold tracking-[0.16em] text-brand-strong uppercase" data-testid="about-principles-eyebrow">The thinking behind LeadFlow</p><h2 className="mt-5 text-[32px] leading-[1.12] font-semibold sm:text-[40px]" data-testid="about-principles-headline">Lead management.<br />Not more busywork.</h2><p className="mt-5 text-base leading-relaxed text-ink-muted" data-testid="about-principles-intro">Scattered inboxes, spreadsheets, and unclear assignments make a busy day harder. LeadFlow's proposed experience focuses on the work real estate professionals do every day.</p></div>
          <ol className="divide-y divide-line border-t border-line">{PRINCIPLES.map((principle) => <li key={principle.id} className="flex gap-5 py-7 first:pt-7" data-testid={`about-principle-${principle.id}`}><span className="pt-1 font-mono text-xs text-slate-400" data-testid={`about-principle-number-${principle.id}`}>{principle.number}</span><div><h3 className="text-lg font-semibold" data-testid={`about-principle-title-${principle.id}`}>{principle.title}</h3><p className="mt-3 text-[15px] leading-relaxed text-ink-muted" data-testid={`about-principle-copy-${principle.id}`}>{principle.copy}</p></div></li>)}</ol>
        </div></Container>
      </section>

      <section className="border-t border-line py-16 sm:py-24" data-testid="about-audience-section">
        <Container><h2 className="max-w-2xl text-[32px] leading-[1.12] font-semibold sm:text-[40px]" data-testid="about-audience-headline">Designed around the people<br className="hidden sm:block" /> behind every property.</h2><div className="mt-10 grid gap-8 md:grid-cols-3">{AUDIENCES.map((audience) => <article key={audience.id} className="border-t border-line pt-6" data-testid={`about-audience-${audience.id}`}><audience.icon className="size-6 text-brand-strong" aria-hidden="true" /><h3 className="mt-5 text-lg font-semibold" data-testid={`about-audience-title-${audience.id}`}>{audience.title}</h3><p className="mt-3 text-[15px] leading-relaxed text-ink-muted" data-testid={`about-audience-copy-${audience.id}`}>{audience.copy}</p></article>)}</div>
          <div className="mt-14 rounded-xl border border-line bg-white p-6 sm:p-8" data-testid="about-prototype-notice"><p className="text-xs font-semibold tracking-wide text-brand-strong uppercase" data-testid="about-prototype-label">About this prototype</p><p className="mt-3 max-w-4xl text-sm leading-relaxed text-ink-muted" data-testid="about-prototype-description">LeadFlow is currently presented here as an interactive frontend prototype, not an operating service. This page describes the product concept and intended audience, not a verified company history. Names, companies, testimonials, lead records, and metrics shown throughout the prototype are fictional and illustrative. Pricing and features are proposed, and no real email, SMS, payments, or external integrations are running.</p><p className="mt-3 text-sm leading-relaxed text-ink-muted" data-testid="about-demo-disclaimer">The Book a Demo form records your request only in the prototype's local interface. It does not schedule a meeting or send your details to a sales team.</p></div>
        </Container>
      </section>
      <FinalCta testId="about-final-cta" title="Every lead deserves a clear next step." copy="Explore a more organized way to manage prospects, coordinate agents, and keep follow-ups in view." />
    </main>
    <Footer />
  </div>;
}