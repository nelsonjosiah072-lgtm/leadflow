import { Fragment, useEffect, useState } from "react";
import { Check, Minus } from "lucide-react";
import { Navbar } from "@/components/marketing/navbar";
import { Footer } from "@/components/marketing/footer";
import { FinalCta } from "@/components/marketing/final-cta";
import { Container, Eyebrow, SectionHeading } from "@/components/marketing/section";
import { PricingCards, ProposedPricingNote } from "@/components/marketing/pricing-cards";
import { FaqAccordion, type FaqItem } from "@/components/marketing/faq";
import { BookDemoButton } from "@/components/marketing/book-demo-button";
import { COMPARISON, PLANS } from "@/data/plans";
import { cn } from "@/lib/utils";

const PRICING_FAQ: FaqItem[] = [
  { q: "Can I add more agents later?", a: "The proposed plans are structured around team size, so moving to a plan with more users is the intended path as you grow. How additional agents would be added or billed has not been finalized — it can be discussed during a demo." },
  { q: "Can I change my plan?", a: "The proposed plans are designed so a business can move between Solo, Team, and Brokerage as its needs change. The exact process and timing for plan changes should be confirmed during a demo." },
  { q: "Is there a setup fee?", a: "Setup and onboarding terms have not been finalized for this prototype. Any setup costs can be discussed during a demo." },
  { q: "Can I import existing leads?", a: "Existing lead data is an important part of switching systems. Share your current CRM, spreadsheet, or contact database during your demo so the available import options can be confirmed." },
  { q: "Does LeadFlow support automation?", a: "LeadFlow's proposed feature set includes lead assignment rules, follow-up reminders, and task creation. Automated email and SMS messaging are not included in this prototype and should be confirmed before being offered as a live feature." },
  { q: "Can multiple agents manage leads?", a: "Yes — the proposed Team and Brokerage plans are designed for multiple agents, with lead assignment and visibility into who owns each opportunity. The proposed Solo plan is for a single user." },
  { q: "Is there a long-term contract?", a: "Contract terms, cancellation policies, and billing conditions have not been finalized. We recommend discussing these details during your demo." },
];

type Billing = "monthly" | "annual";

function Cell({ v }: { v: boolean | string }) {
  if (v === true) return <Check className="mx-auto size-[18px] text-brand-strong" aria-label="Included" />;
  if (v === false) return <Minus className="mx-auto size-4 text-slate-300" aria-label="Not included" />;
  return <span className="text-[14px] font-medium text-navy">{v}</span>;
}

export default function Pricing() {
  const [billing, setBilling] = useState<Billing>("monthly");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-svh overflow-x-clip bg-canvas" data-testid="pricing-page">
      <Navbar />
      <main>
        <section className="relative pt-16 pb-20 sm:pt-24">
          <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />
          <Container className="relative">
            <div className="max-w-3xl">
              <Eyebrow className="mb-5">Pricing</Eyebrow>
              <h1 className="text-[40px] leading-[1.04] font-semibold tracking-[-0.03em] sm:text-[56px]" data-testid="pricing-headline">
                Simple Pricing. More Organized Real Estate Teams.
              </h1>
              <p className="mt-6 max-w-2xl text-[17.5px] leading-relaxed text-ink">
                Choose a plan designed around how you manage leads, coordinate agents, and grow your real estate business.
              </p>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <div role="radiogroup" aria-label="Billing period" className="inline-flex rounded-xl border border-line bg-white p-1 shadow-card" data-testid="billing-toggle">
                {(["monthly", "annual"] as const).map((b) => (
                  <button
                    key={b}
                    type="button"
                    role="radio"
                    aria-checked={billing === b}
                    data-testid={`billing-toggle-${b}`}
                    onClick={() => setBilling(b)}
                    className={cn(
                      "rounded-[9px] px-5 py-2 text-[14.5px] font-medium capitalize outline-none transition-[background-color,color] duration-200 focus-visible:ring-3 focus-visible:ring-brand/40",
                      billing === b ? "bg-navy text-white" : "text-ink hover:text-navy",
                    )}
                  >
                    {b}
                  </button>
                ))}
              </div>
              <span className="rounded-full bg-green-50 px-3 py-1 text-[13px] font-medium text-green-700 ring-1 ring-green-200 ring-inset" data-testid="billing-annual-savings">
                Annual billing — about 2 months free
              </span>
            </div>

            <div className="mt-16">
              <PricingCards billing={billing} idPrefix="pricing" />
            </div>
            <ProposedPricingNote testId="pricing-proposed-note" />
          </Container>
        </section>

        <section className="border-y border-line bg-white py-20 sm:py-24" data-testid="comparison-section">
          <Container>
            <SectionHeading eyebrow="Compare plans" title="Every plan, side by side." copy="A proposed feature breakdown across Solo, Team, and Brokerage." />
            <div className="mt-12 overflow-x-auto rounded-2xl border border-line" data-testid="comparison-table-scroll">
              <table className="w-full min-w-[640px] border-collapse text-left" data-testid="comparison-table">
                <thead>
                  <tr className="bg-canvas">
                    <th scope="col" className="w-[40%] px-5 py-4 text-[13px] font-medium text-ink-muted">Feature</th>
                    {PLANS.map((p) => (
                      <th key={p.id} scope="col" className={cn("px-4 py-4 text-center text-[14px] font-semibold text-navy", p.popular && "bg-brand-tint")}>
                        {p.name}
                        <span className="tabular block text-[12px] font-normal text-ink-muted">
                          ${(billing === "monthly" ? p.monthly : p.annual).toLocaleString("en-US")}/{billing === "monthly" ? "mo" : "yr"}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON.map((g) => (
                    <Fragment key={g.group}>
                      <tr className="border-t border-line bg-slate-50/70">
                        <th colSpan={4} scope="colgroup" className="px-5 py-2.5 text-[11.5px] font-semibold tracking-[0.12em] text-ink-muted uppercase">
                          {g.group}
                        </th>
                      </tr>
                      {g.rows.map((r) => (
                        <tr key={r.label} className="border-t border-line" data-testid={`comparison-row-${r.label.toLowerCase().replace(/[^a-z]+/g, "-")}`}>
                          <th scope="row" className="px-5 py-3.5 text-[14.5px] font-normal text-ink">{r.label}</th>
                          {r.values.map((v, i) => (
                            <td key={PLANS[i].id} className={cn("px-4 py-3.5 text-center", PLANS[i].popular && "bg-brand-tint/50")}>
                              <Cell v={v} />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </Fragment>
                  ))}
                  <tr className="border-t border-line">
                    <td className="px-5 py-5" />
                    {PLANS.map((p) => (
                      <td key={p.id} className={cn("px-4 py-5 text-center", p.popular && "bg-brand-tint/50")}>
                        <BookDemoButton testId={`comparison-book-demo-${p.id}`} size="sm" tone={p.popular ? "navy" : "outline"} />
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </Container>
        </section>

        <section className="py-20 sm:py-28" data-testid="pricing-faq-section">
          <Container>
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <SectionHeading eyebrow="Pricing FAQ" title="Plan questions, answered carefully." copy="Where details aren't finalized yet, we say so — and they can be covered in a demo." />
              </div>
              <div className="lg:col-span-8">
                <FaqAccordion items={PRICING_FAQ} idPrefix="pricing-faq" />
              </div>
            </div>
          </Container>
        </section>

        <FinalCta
          testId="pricing-cta"
          title="Ready to Get Your Leads Organized?"
          copy="See how LeadFlow brings your leads, follow-ups, and team activity into one organized workspace."
        />
      </main>
      <Footer />
    </div>
  );
}
