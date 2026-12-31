# LeadFlow — Vercel Dependency Resolution Repair

LeadFlow helps real estate companies manage private leads, prioritize follow-ups and review company activity.
This repair addresses the reported backend dependency conflict without changing the application or its customer data.

## Who it's for
- The LeadFlow owner whose Vercel build cannot resolve the existing integration package.
- Existing companies, agents and visitors whose working features must remain unchanged.

## Core features and experience
- Keep `emergentintegrations==0.2.2` and its existing package source; do not remove it or replace its providers.
- Declare the exact requested direct dependency: `litellm @ https://customer-assets.emergentagent.com/internal-asset/library/litellm-1.80.0-py3-none-any.whl`.
- Produce a consistent backend lockfile using a compatible uv release, covering all existing backend dependencies rather than only the two named packages.
- Preserve existing packages and version constraints wherever compatible. As selected, make only additional version adjustments that are necessary for resolution, and explain each one; no blanket upgrades or package removal.
- Report every changed file, the uv version used, whether the complete dependency set resolves, and any remaining blocker. Successful dependency resolution is not presented as a completed Vercel deployment.
- Leave frontend functionality, application logic, authentication, company isolation, customer records, scheduling and email safeguards unchanged. No emails are sent or replayed for this repair.

## User flow
1. The owner receives the corrected backend dependency declaration and consistent lockfile.
2. The accompanying report identifies the changed files, any necessary version adjustments and the dependency-resolution outcome.
3. A subsequent Vercel build can use the corrected dependencies; any separate build failure remains clearly distinguished from this dependency conflict.
4. Existing customers continue using the current site without account changes or data migration caused by this repair.

## UI/UX feel
- No visible interface changes, new screens or redesigned controls.
- Existing styling, navigation and customer workflows remain intact.
- Completion reporting distinguishes a resolved dependency graph from publication or repaired live journeys.

## Implementation phases

Only Phase 1, the MVP, is included in this proposal. Later phases require separate approval.

### Phase 1 — MVP: repair backend dependency resolution
Add the requested direct wheel dependency, retain the integration package at 0.2.2, and produce a compatible lockfile covering the existing backend dependency set. Limit other adjustments to those required for resolution. Deliver a precise file-change and resolution report. No application-logic changes or publication are included.

### Phase 2 — confirmed Vercel build and publication, deferred
Retry the actual Vercel deployment against an explicitly identified project and address any separate build blocker with appropriate approval. This phase does not assume that dependency resolution alone proves deployment success.

### Phase 3 — remaining live reliability work, deferred
Address any remaining customer-facing or live-only failures through a separate, evidence-based proposal. Earlier reported live 404 and enquiry-loading problems are not assumed resolved by this dependency repair.

## Assumptions
- `backend/pyproject.toml` and `backend/uv.lock` are absent from the current checkout. Minimal backend project and lock metadata will therefore be created from the existing backend dependency list rather than treating unseen files as already inspected or repaired.
- The existing dependency list and package source are the starting point. With no existing lockfile available here, no claim is made that a prior locked set of transitive versions can be preserved exactly; unnecessary version changes remain prohibited.
- The supplied litellm wheel URL is the intended source. Its availability and compatibility are not yet established; a remaining conflict will be reported rather than hidden by dropping packages or changing application behavior.
- Only necessary additional dependency adjustments are authorized. The fixed `emergentintegrations==0.2.2` requirement is not negotiable within this repair.
- No Vercel project or destination address has been supplied. This approval covers the backend dependency correction and resolution report, not a new publication, live-site modification or cancellation of a deployment already underway.
- Existing integration accounts, credentials, user access and email behavior remain unchanged. No frontend changes, business-rule changes, data reset, new features or security audit are included.
