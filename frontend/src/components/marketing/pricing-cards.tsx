import { Check } from "lucide-react";
import { PLANS } from "@/data/plans";
import { BookDemoButton } from "./book-demo-button";
import { cn } from "@/lib/utils";

export function PricingCards({ billing = "monthly", idPrefix }: { billing?: "monthly" | "annual"; idPrefix: string }) {
  return (
    <div className="grid items-stretch gap-6 lg:grid-cols-3">
      {PLANS.map((p) => {
        const price = billing === "monthly" ? p.monthly : p.annual;
        return (
          <article
            key={p.id}
            id={`${idPrefix}-plan-${p.id}`}
            tabIndex={-1}
            data-testid={`${idPrefix}-plan-card-${p.id}`}
            className={cn(
              "relative flex scroll-mt-28 flex-col rounded-2xl border bg-white p-7 outline-brand sm:p-8",
              p.popular ? "border-navy shadow-float ring-1 ring-navy lg:-my-3 lg:py-11" : "border-line shadow-card",
            )}
          >
            {p.popular && (
              <span
                data-testid={`${idPrefix}-most-popular-badge`}
                className="absolute -top-3 left-7 rounded-full bg-brand px-3 py-1 text-[11px] font-semibold tracking-wider text-white uppercase"
              >
                Most Popular
              </span>
            )}
            <h3 className="text-sm font-semibold tracking-[0.14em] uppercase" data-testid={`${idPrefix}-plan-name-${p.id}`}>
              {p.name}
            </h3>
            <p className="mt-2 text-[15px] text-ink-muted" data-testid={`${idPrefix}-plan-tagline-${p.id}`}>{p.tagline}</p>
            <p className="mt-3 text-[11px] font-medium tracking-wide text-ink-muted uppercase" data-testid={`${idPrefix}-plan-proposed-label-${p.id}`}>Proposed plan · not an active subscription</p>
            <div className="mt-6 flex items-baseline gap-1.5">
              <span className="tabular text-[44px] leading-none font-semibold tracking-tight text-navy" data-testid={`${idPrefix}-plan-price-${p.id}`}>
                ${price.toLocaleString("en-US")}
              </span>
              <span className="text-[15px] text-ink-muted">/{billing === "monthly" ? "month" : "year"}</span>
            </div>
            <p className="mt-2 min-h-5 text-[13px] text-ink-muted" data-testid={`${idPrefix}-plan-note-${p.id}`}>
              {billing === "annual" ? (
                <span className="font-medium text-success">Save ${(p.monthly * 12 - p.annual).toLocaleString("en-US")} — about 2 months free</span>
              ) : (
                "Proposed prototype price"
              )}
            </p>
            <BookDemoButton
              testId={`${idPrefix}-plan-book-demo-${p.id}`}
              tone={p.popular ? "navy" : "outline"}
              className="mt-6 w-full"
            />
            <p className="mt-7 border-t border-line pt-5 text-xs font-medium text-ink-muted" data-testid={`${idPrefix}-plan-features-label-${p.id}`}>Proposed features and limits</p>
            <ul className="mt-4 space-y-3 text-[14.5px] text-ink">
              {p.features.map((f, index) => (
                <li key={f} className="flex items-start gap-2.5" data-testid={`${idPrefix}-plan-feature-${p.id}-${index + 1}`}>
                  <Check className="mt-0.5 size-4 shrink-0 text-brand-strong" />
                  {f}
                </li>
              ))}
            </ul>
          </article>
        );
      })}
    </div>
  );
}

export function ProposedPricingNote({ testId }: { testId: string }) {
  return (
    <p data-testid={testId} className="mx-auto mt-10 max-w-2xl text-center text-[13px] leading-relaxed text-ink-muted">
      Proposed prices, features and limits — not finalized commercial terms. No payments or plan changes are processed here.
      Company managers can review their own team's follow-up activity; shared editing and portfolio reports remain illustrative.
      Book a Demo sends a real signed-in enquiry and confirmation, but does not schedule a meeting.
    </p>
  );
}
