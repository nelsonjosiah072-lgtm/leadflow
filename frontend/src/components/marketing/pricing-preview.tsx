import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Container, SectionHeading } from "./section";
import { PricingCards, ProposedPricingNote } from "./pricing-cards";

export function PricingPreview() {
  return (
    <section id="pricing" className="border-y border-line bg-white py-20 sm:py-28" data-testid="pricing-preview-section">
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Pricing"
            title="Simple Pricing for Real Estate Teams."
            copy="Choose a plan that fits the way your real estate business works."
          />
          <Link
            to="/pricing"
            data-testid="pricing-preview-full-details-link"
            className="group inline-flex items-center gap-1.5 text-[15px] font-medium text-navy underline-offset-4 hover:underline"
          >
            View full plan details
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
        <div className="mt-16">
          <PricingCards idPrefix="pricing-preview" />
        </div>
        <ProposedPricingNote testId="pricing-preview-proposed-note" />
      </Container>
    </section>
  );
}
