import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, CheckCircle2 } from "lucide-react";
import { Navbar } from "@/components/marketing/navbar";
import { Footer } from "@/components/marketing/footer";
import { Container } from "@/components/marketing/section";
import { ExperienceAccess } from "@/components/marketing/experience-access";
import { FEATURE_GUIDES } from "@/data/guides";

export default function Help() {
  return <div className="min-h-svh bg-canvas" data-testid="help-page">
    <Navbar />
    <main>
      <section className="border-b border-line bg-white py-16 sm:py-20">
        <Container>
          <p className="flex items-center gap-2 text-xs font-semibold tracking-widest text-brand uppercase" data-testid="help-eyebrow"><BookOpen className="size-4" />LeadFlow help center</p>
          <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-tight sm:text-5xl" data-testid="help-headline">A little guidance.<br />A clearer next step.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-muted" data-testid="help-introduction">Practical guides to organizing leads, understanding readiness, and following up thoughtfully—with a clear distinction between the public demo and your real workspace.</p>
          <ExperienceAccess idPrefix="help" className="mt-6 max-w-3xl sm:grid-cols-2" />
        </Container>
      </section>
      <section className="py-12 sm:py-16">
        <Container>
          <div className="mb-8 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/50 p-5 text-sm leading-relaxed text-blue-900" data-testid="help-safety"><CheckCircle2 className="mt-1 size-5 shrink-0" />These are read-only guides. Reading them never edits a record or sends an email. Real actions always happen through the signed-in workspace controls.</div>
          <div className="grid items-start gap-5 lg:grid-cols-2">
            {FEATURE_GUIDES.map((guide, index) => <article key={guide.id} className="rounded-xl border border-line bg-white p-6" data-testid={`help-guide-${guide.id}`}>
              <p className="text-xs font-medium text-ink-muted" data-testid={`help-guide-number-${guide.id}`}>GUIDE {String(index + 1).padStart(2, "0")}</p>
              <h2 className="mt-3 text-xl font-semibold" data-testid={`help-guide-title-${guide.id}`}>{guide.title}</h2>
              <p className="mt-2 text-sm text-ink-muted" data-testid={`help-guide-description-${guide.id}`}>{guide.description}</p>
              <details className="mt-5 border-t border-line pt-4">
                <summary className="cursor-pointer rounded text-sm font-medium text-blue-700 outline-none transition-colors hover:text-blue-900 focus-visible:ring-2 focus-visible:ring-brand" data-testid={`help-guide-expand-${guide.id}`}>Read the step-by-step guide</summary>
                <ol className="mt-5 space-y-5">{guide.steps.map((step, i) => <li key={step.title} className="flex gap-3" data-testid={`help-guide-step-${guide.id}-${i + 1}`}>
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-slate-50 text-xs text-ink-muted" data-testid={`help-guide-step-number-${guide.id}-${i + 1}`}>{i + 1}</span>
                  <div><h3 className="text-sm font-semibold" data-testid={`help-guide-step-title-${guide.id}-${i + 1}`}>{step.title}</h3><p className="mt-2 text-sm leading-relaxed text-ink-muted" data-testid={`help-guide-step-text-${guide.id}-${i + 1}`}>{step.text}</p></div>
                </li>)}</ol>
              </details>
              <Link to={guide.id === "prototype" ? "/dashboard" : `/workspace?guide=${guide.id}`} className="mt-5 inline-flex items-center gap-2 rounded text-xs font-medium text-navy transition-colors hover:text-brand focus-visible:ring-2 focus-visible:ring-brand" data-testid={`help-guide-${guide.id === "prototype" ? "dashboard" : "workspace"}-${guide.id}`}>
                {guide.id === "prototype" ? "Explore sample dashboard" : "Open guide in private workspace"}<ArrowRight className="size-3" />
              </Link>
            </article>)}
          </div>
        </Container>
      </section>
    </main>
    <Footer />
  </div>;
}