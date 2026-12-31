import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, Check, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { buttonVariants } from "@/components/ui/button";
import { PLANS, recommendPlan } from "@/data/plans";

export function PlanFinder({ billing }: { billing: "monthly" | "annual" }) {
  const [teamSize, setTeamSize] = useState("");
  const [activeLeads, setActiveLeads] = useState("");
  const users = Number(teamSize);
  const leads = Number(activeLeads);
  const validUsers = teamSize !== "" && Number.isSafeInteger(users) && users >= 1;
  const validLeads = activeLeads !== "" && Number.isSafeInteger(leads) && leads >= 0;
  const userError = teamSize !== "" && !validUsers;
  const leadError = activeLeads !== "" && !validLeads;
  const ready = validUsers && validLeads;
  const plan = ready ? recommendPlan(users, leads) : undefined;
  const maxUsers = Math.max(...PLANS.map((item) => item.maxUsers));
  const maxLeads = Math.max(...PLANS.map((item) => item.maxActiveLeads));

  return (
    <section id="plan-finder" className="mt-8 scroll-mt-24 overflow-hidden rounded-2xl border border-line bg-white shadow-card" aria-labelledby="plan-finder-title" data-testid="plan-finder">
      <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
        <div className="min-w-0 p-6 sm:p-8">
          <p className="flex items-center gap-2 text-xs font-semibold tracking-widest text-brand-strong uppercase" data-testid="plan-finder-eyebrow"><SlidersHorizontal className="size-4" aria-hidden="true" />Plan finder</p>
          <h2 id="plan-finder-title" className="mt-3 text-2xl font-semibold tracking-tight" data-testid="plan-finder-title">Two numbers. A clearer choice.</h2>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-muted" data-testid="plan-finder-description">Enter your team size and active leads. We’ll suggest the smallest proposed plan that fits both limits.</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="grid min-w-0 content-start gap-2">
              <Label htmlFor="plan-finder-users" data-testid="plan-finder-users-label">People using LeadFlow</Label>
              <Input id="plan-finder-users" type="number" inputMode="numeric" min={1} step={1} value={teamSize} placeholder="e.g. 3" onChange={(event) => setTeamSize(event.target.value)} aria-invalid={userError} aria-describedby={userError ? "plan-finder-users-error" : "plan-finder-users-help"} className="h-11 bg-white" data-testid="plan-finder-users" />
              <p id="plan-finder-users-help" className="text-xs text-ink-muted" data-testid="plan-finder-users-help">Include yourself.</p>
              {userError && <p id="plan-finder-users-error" role="alert" className="text-xs text-red-700" data-testid="plan-finder-users-error">Enter a whole number of at least 1.</p>}
            </div>
            <div className="grid min-w-0 content-start gap-2">
              <Label htmlFor="plan-finder-leads" data-testid="plan-finder-leads-label">Active leads</Label>
              <Input id="plan-finder-leads" type="number" inputMode="numeric" min={0} step={1} value={activeLeads} placeholder="e.g. 800" onChange={(event) => setActiveLeads(event.target.value)} aria-invalid={leadError} aria-describedby={leadError ? "plan-finder-leads-error" : "plan-finder-leads-help"} className="h-11 bg-white" data-testid="plan-finder-leads" />
              <p id="plan-finder-leads-help" className="text-xs text-ink-muted" data-testid="plan-finder-leads-help">Prospects managed at the same time.</p>
              {leadError && <p id="plan-finder-leads-error" role="alert" className="text-xs text-red-700" data-testid="plan-finder-leads-error">Enter a whole number of 0 or more.</p>}
            </div>
          </div>
          <p className="mt-5 text-[11px] leading-relaxed text-ink-muted" data-testid="plan-finder-privacy">Your numbers stay on this page. Nothing is submitted or added to your workspace.</p>
        </div>
        <div className="min-w-0 bg-navy p-6 text-white sm:p-8" aria-live="polite" aria-atomic="true" data-testid="plan-finder-result">
          {!ready ? <div className="flex h-full min-h-48 flex-col justify-center" data-testid="plan-finder-empty">
            <p className="text-xs font-medium tracking-widest text-blue-300 uppercase" data-testid="plan-finder-empty-label">Built around your needs</p>
            <h3 className="mt-3 text-xl font-semibold text-white" data-testid="plan-finder-empty-title">Find your fit.</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-300" data-testid="plan-finder-empty-description">Enter both numbers to see a recommendation. No account, email address or payment required.</p>
          </div> : plan ? <div data-testid="plan-finder-match">
            <p className="flex items-center gap-1.5 text-[11px] font-medium tracking-wider text-blue-300 uppercase" data-testid="plan-finder-match-label"><Check className="size-3.5" aria-hidden="true" />Smallest matching proposed plan</p>
            <h3 className="mt-3 text-2xl font-semibold text-white" data-testid="plan-finder-plan-name">{plan.name}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300" data-testid="plan-finder-fit-reason">Fits {users.toLocaleString("en-US")} {users === 1 ? "user" : "users"} and {leads.toLocaleString("en-US")} active leads.</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400" data-testid="plan-finder-capacity">Proposed limits: {plan.maxUsers} {plan.maxUsers === 1 ? "user" : "users"} · {plan.maxActiveLeads.toLocaleString("en-US")} active leads.</p>
            <p className="mt-5 flex flex-wrap items-baseline gap-2" data-testid="plan-finder-price"><span className="text-4xl font-semibold tracking-tight">${(billing === "monthly" ? plan.monthly : plan.annual).toLocaleString("en-US")}</span><span className="text-sm text-slate-300">/{billing === "monthly" ? "month" : "year"}</span></p>
            <p className="mt-2 text-xs text-blue-200" data-testid="plan-finder-price-note">{billing === "annual" ? `Proposed annual total · save $${(plan.monthly * 12 - plan.annual).toLocaleString("en-US")} versus 12 monthly payments` : "Proposed monthly price · annual options above"}</p>
            <a href={`#pricing-plan-${plan.id}`} className={`${buttonVariants({ variant: "outline", size: "sm" })} mt-5 bg-white text-navy hover:bg-blue-50`} data-testid="plan-finder-view-plan">View {plan.name} plan<ArrowDown className="size-3.5" aria-hidden="true" /></a>
          </div> : <div data-testid="plan-finder-no-match">
            <p className="text-xs font-medium tracking-wider text-blue-300 uppercase" data-testid="plan-finder-no-match-label">Beyond the listed limits</p>
            <h3 className="mt-3 text-xl font-semibold text-white" data-testid="plan-finder-no-match-title">No listed plan fits both numbers.</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-300" data-testid="plan-finder-no-match-description">The largest proposed plan supports {maxUsers} users and {maxLeads.toLocaleString("en-US")} active leads. We won’t recommend a plan that falls short.</p>
            <Link to="/contact" className="group mt-5 inline-flex items-center gap-2 rounded text-sm font-medium text-white underline-offset-4 transition-colors hover:text-blue-200 hover:underline focus-visible:ring-2 focus-visible:ring-blue-300" data-testid="plan-finder-contact-link">Discuss your requirements<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></Link>
          </div>}
        </div>
      </div>
      <p className="border-t border-line bg-slate-50 px-6 py-4 text-xs leading-relaxed text-ink-muted sm:px-8" data-testid="plan-finder-disclosure">Recommendations compare proposed capacity limits, not currently available subscriptions. Team access and plan bundles remain proposed; your private workspace stays individual. This tool does not purchase a plan or change access.</p>
    </section>
  );
}