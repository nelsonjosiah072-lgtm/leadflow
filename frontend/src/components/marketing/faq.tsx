import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Accordion as A } from "@base-ui/react/accordion";
import { Container, SectionHeading } from "./section";
import { BookDemoButton } from "./book-demo-button";

export interface FaqItem {
  q: string;
  a: ReactNode;
}

export const HOME_FAQ: FaqItem[] = [
  {
    q: "I already use a CRM. Why would I need LeadFlow?",
    a: "LeadFlow is designed to make real estate lead management simpler and more organized. If your current system feels complicated or your team struggles to keep track of follow-ups, LeadFlow may be worth exploring. During your demo, we'll help you understand how it compares with your existing workflow.",
  },
  {
    q: "Is LeadFlow difficult to learn?",
    a: "LeadFlow is designed with simplicity in mind. Its interface focuses on the activities real estate professionals use every day: managing contacts, assigning leads, tracking opportunities, and organizing follow-ups.",
  },
  {
    q: "Will my agents actually use it?",
    a: "LeadFlow is designed to make everyday lead management straightforward. Agents can see their assigned prospects, update lead statuses, and track their next steps from one organized workspace.",
  },
  {
    q: "Can I import my existing leads?",
    a: "Existing lead data is an important part of switching systems. Discuss your current CRM, spreadsheet, or contact database during your demo so the available import options can be confirmed.",
  },
  {
    q: "Does LeadFlow automatically follow up with leads?",
    a: "LeadFlow's proposed feature set includes follow-up reminders, task management, and workflow automation. Automated email and SMS messaging are not currently included in this prototype and should be confirmed before being offered as a live feature.",
  },
  {
    q: "Is LeadFlow suitable for a solo real estate agent?",
    a: "Yes. The proposed Solo plan is designed for independent agents who want to organize their contacts, manage their pipeline, and keep track of follow-ups without needing a large team platform.",
  },
  {
    q: "What if my real estate team grows?",
    a: "LeadFlow's proposed plans are designed to accommodate different team sizes. You can start with an individual plan and explore the Team or Brokerage options as your business grows.",
  },
  {
    q: "How much does LeadFlow cost?",
    a: (
      <>
        <p>Proposed pricing is:</p>
        <ul className="my-3 list-disc space-y-1 pl-5">
          <li>Solo: $49/month.</li>
          <li>Team: $149/month.</li>
          <li>Brokerage: $299/month.</li>
        </ul>
        <p>Annual billing options are also proposed. Final commercial pricing and plan terms should be confirmed before launch.</p>
      </>
    ),
  },
  {
    q: "Is there a long-term contract?",
    a: "Contract terms, cancellation policies, and billing conditions should be confirmed before purchasing. We recommend discussing these details during your demo.",
  },
  {
    q: "Can I see how LeadFlow works before making a decision?",
    a: "Absolutely. Book a demo to explore the platform, see the lead management workflow, and determine whether it fits your real estate business.",
  },
];

export function FaqAccordion({ items, idPrefix }: { items: FaqItem[]; idPrefix: string }) {
  return (
    <A.Root className="divide-y divide-line border-y border-line" data-testid={`${idPrefix}-accordion`}>
      {items.map((it, i) => (
        <A.Item key={it.q} value={`item-${i}`} className="group/item" data-testid={`${idPrefix}-item-${i + 1}`}>
          <A.Header className="flex">
            <A.Trigger
              data-testid={`${idPrefix}-trigger-${i + 1}`}
              className="group/trigger flex flex-1 items-center justify-between gap-6 rounded-lg py-5 text-left text-[16.5px] font-medium text-navy outline-none transition-colors duration-200 hover:text-brand-strong focus-visible:ring-3 focus-visible:ring-brand/40 aria-expanded:text-brand-strong"
            >
              {it.q}
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-line bg-white text-ink-muted transition-[background-color,border-color,color] duration-200 group-aria-expanded/trigger:border-navy group-aria-expanded/trigger:bg-navy group-aria-expanded/trigger:text-white">
                <ChevronDown className="size-4 transition-transform duration-300 group-aria-expanded/trigger:rotate-180" />
              </span>
            </A.Trigger>
          </A.Header>
          <A.Panel className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-300 ease-out data-ending-style:h-0 data-starting-style:h-0">
            <div className="max-w-2xl pr-10 pb-6 text-[15.5px] leading-relaxed text-ink" data-testid={`${idPrefix}-answer-${i + 1}`}>
              {it.a}
            </div>
          </A.Panel>
        </A.Item>
      ))}
    </A.Root>
  );
}

export function Faq() {
  return (
    <section id="faq" className="py-20 sm:py-28" data-testid="faq-section">
      <Container>
        <div
          data-testid="objection-banner"
          className="flex flex-col gap-8 rounded-2xl border border-line bg-white p-8 shadow-card sm:p-12 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="max-w-2xl">
            <h2 className="text-[28px] leading-[1.12] font-semibold sm:text-[36px]">You Didn't Get Into Real Estate to Manage Spreadsheets.</h2>
            <p className="mt-4 text-[17px] leading-relaxed text-ink-muted">
              Spend less time chasing information and more time building relationships with the people who matter.
            </p>
          </div>
          <BookDemoButton testId="objection-banner-book-demo-button" size="lg" tone="blue" arrow />
        </div>

        <div className="mt-20 grid gap-12 lg:grid-cols-12">
          <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <SectionHeading
              eyebrow="FAQ"
              title="Questions? We've Got Answers."
              copy="Everything you need to know before bringing your real estate leads into one place."
            />
          </div>
          <div className="lg:col-span-8">
            <FaqAccordion items={HOME_FAQ} idPrefix="faq" />
          </div>
        </div>
      </Container>
    </section>
  );
}
