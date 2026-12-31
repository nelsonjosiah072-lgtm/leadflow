import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Accordion as A } from "@base-ui/react/accordion";
import { Container, SectionHeading } from "./section";
import { BookDemoButton } from "./book-demo-button";
import { PLANS } from "@/data/plans";

export interface FaqItem {
  q: string;
  a: ReactNode;
}

export const HOME_FAQ: FaqItem[] = [
  {
    q: "I already use a CRM. Why would I need LeadFlow?",
    a: "LeadFlow focuses on organizing enquiries, Hot/Warm/Cold readiness, contact-first priorities and permission-based follow-ups. Explore the fictional sample dashboard or sign in to manage your own real leads. It does not currently connect to or import from your existing CRM.",
  },
  {
    q: "Is LeadFlow difficult to learn?",
    a: "The public sample dashboard has an optional hands-on walkthrough using fictional leads. The Guide tab explains real private-workspace actions separately, including readiness ratings, contact order and email safeguards. Reading a guide never changes a record or sends an email.",
  },
  {
    q: "Will my agents actually use it?",
    a: "Agents manage their own leads. Managers create an isolated company and invite agents, who explicitly accept before their lead activity becomes visible. The manager overview shows work needing attention and recent activity without exposing private notes. Public dashboard team examples are still fictional, and adoption is not guaranteed.",
  },
  {
    q: "Can I import my existing leads?",
    a: "Not currently. Add individual enquiry contacts manually in the private workspace. CSV imports and external CRM or lead-source integrations are not available, and public sample leads are never copied into your account.",
  },
  {
    q: "Does LeadFlow automatically follow up with leads?",
    a: "Yes, in the signed-in private workspace. Eligible prospects with recorded permission and follow-up emails enabled can receive an immediate stage-change email, plus a scheduled enquiry update after you log contact. You can change or cancel a pending schedule; opt-outs stop pending sends. Provider acceptance is not confirmed delivery. Fictional sample-dashboard tasks send nothing, and SMS is not available.",
  },
  {
    q: "Is LeadFlow suitable for a solo real estate agent?",
    a: "Yes. The private workspace is for individual accounts: organize your real contacts, review Hot/Warm/Cold readiness and see who needs attention first. The Solo price card is a proposed commercial plan, not a subscription you can purchase here.",
  },
  {
    q: "What if my real estate team grows?",
    a: "Company managers can invite agents and review their company's follow-up activity, with every company isolated from the others. Agents still edit only their own leads; reassignment and shared editing are not available. Team and Brokerage pricing and plan bundles remain proposed, not purchasable upgrades.",
  },
  {
    q: "How much does LeadFlow cost?",
    a: (
      <>
        <p>Proposed pricing is:</p>
        <ul className="my-3 list-disc space-y-1 pl-5">
          {PLANS.map((plan) => <li key={plan.id} data-testid={`faq-price-plan-${plan.id}`}>{plan.name}: ${plan.monthly.toLocaleString("en-US")}/month.</li>)}
        </ul>
        <p>Annual prices and feature bundles are also proposed, not active subscriptions or finalized commercial terms. No payments are processed here.</p>
      </>
    ),
  },
  {
    q: "Is there a long-term contract?",
    a: "There are no paid subscriptions to purchase here. Contract terms, cancellation policies, email allowances and billing conditions have not been finalized; the proposed price cards do not establish them.",
  },
  {
    q: "Can I see how LeadFlow works before making a decision?",
    a: "Explore the sample dashboard without signing in, or use the private workspace for real leads. Book a Demo now requires verified sign-in and sends an enquiry to LeadFlow plus a separate confirmation to you. It does not reserve a calendar slot; a date and time are arranged directly.",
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
