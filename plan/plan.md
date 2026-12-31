# LeadFlow — Buyer Matching and Next Actions

LeadFlow helps solo real estate agents and small teams turn buyer requirements into relevant property shortlists and timely follow-ups.
The proposed advantage is a clear explanation of which homes fit, what still needs checking, and what the agent should do next.

## Who it's for
- Solo agents who need a useful daily workflow without a complicated CRM.
- Agents in small teams who manage their own buyers and follow-ups.
- Team managers who want practical coaching signals without gaining access to private buyer notes or contact details.

## Core features and experience
- **Explainable buyer matching:** compare properties with the requirements already recorded inside a lead, including USD budget, preferred areas, property type, bedrooms and bathrooms. Show the reason for each match or mismatch rather than an unexplained percentage.
- **A private property library:** agents add and edit an identifying name or address, asking price, area, type, bedrooms, bathrooms, features, availability and an optional listing link. Only properties they enter are considered; LeadFlow does not imply it has searched the whole market.
- **Honest fit labels:** distinguish properties that meet the recorded criteria, properties needing review, and properties outside the recorded criteria. Missing information is not treated as a match. An unavailable property is excluded from new recommendations.
- **Human review of important preferences:** must-haves and deal-breakers remain visible beside the comparison. Free-text preferences are not claimed to have been understood automatically. A property cannot be presented as fully checked while a recorded must-have or deal-breaker remains unreviewed.
- **A shortlist inside each lead:** save suitable properties and record whether each is shortlisted, discussed with the buyer, or ruled out. The agent records these states; the app does not infer that a buyer saw or replied to a message.
- **One useful next action:** identify a concrete gap such as confirming missing requirements, reviewing potential matches, finding more properties, or discussing a saved shortlist. Reuse existing contact logging and follow-up controls instead of creating another competing task system.
- **Separate fit from readiness:** property fit does not change the existing Hot/Warm/Cold readiness labels or contact-ordering rules. A home can fit a buyer who is not ready to act.
- **Coaching that follows actual work:** a later phase gives managers company-scoped summaries of incomplete requirements, unreviewed options and stalled shortlists. It does not simply add another agent leaderboard or expose private buyer information.
- Preserve real sign-in, existing public-to-private navigation, lead ownership and company separation. The public sample stays separate from real workspace records. Existing email consent, opt-out, scheduling and duplicate-send protections remain unchanged.

## User flow
1. An agent opens a private buyer lead and reviews its existing requirements.
2. The agent adds a property to their library or chooses one already entered, and confirms its availability.
3. LeadFlow displays the relevant comparisons, showing matched facts, mismatches and unknown information.
4. The agent reviews must-haves and deal-breakers, then saves a shortlist or records why a property was ruled out.
5. The lead shows a next action based on the recorded gap. The agent can use the existing contact controls to record a real conversation or arrange the next follow-up.
6. The agent updates the shortlist as properties or buyer requirements change. Previous selections remain available for review rather than being silently treated as current matches.
7. In a later approved phase, a manager uses permitted company-level progress summaries to identify where coaching or follow-through is needed.

## UI/UX feel
- Retain the existing navy-and-blue styling, familiar workspace navigation and mobile-friendly layouts.
- Put comparison reasons and the next action inside the lead, close to the buyer's requirements; avoid a crowded new dashboard.
- Use plain-language fit labels, clear unknown states and a compact property comparison view.
- Keep property suitability visually distinct from buyer readiness so two different assessments are not confused.
- Show empty states honestly: no entered properties, missing buyer requirements, and no suitable matches are different situations.
- Make routine work quick: reuse entered properties, keep a shortlist easy to review, and avoid asking agents to re-enter the same buyer details.

## Implementation phases

Only Phase 1, the MVP, is included in this proposal. Later phases require separate approval.

### Phase 1 — MVP: explainable matching and a clear next action
Add the agent's private property library, comparisons against existing buyer requirements, human review of must-haves/deal-breakers, saved shortlists and next-action guidance inside each lead. Use existing contact and follow-up controls. This phase serves both solo agents and agents in small teams without changing manager access.

No external listing feed, AI service, buyer-facing sharing, automatic outreach or new coaching dashboard is included. The intended benefit is a useful shortlist and a clear action—not a claim that LeadFlow has found every suitable home or will increase conversion rates.

### Phase 2 — team coaching, deferred
Add a focused manager coaching view showing where company workflows stall: incomplete buyer requirements, possible matches awaiting review, and shortlists with no recorded discussion. Provide practical prompts based on recorded activity, not predictions about agent quality or prospect replies. Keep summaries within existing company boundaries and do not reveal private notes, contact details or buyer requirements.

### Phase 3 — buyer feedback and outcomes, deferred
Consider buyer-facing access to agent-approved shortlists, with narrowly scoped access and no exposure of private lead records. Let agents capture feedback, viewings and offers so progress is measured from recorded outcomes. Any sharing method or additional notification behavior requires its own proposal; it is not part of the MVP.

## Assumptions
- Both solo agents and small teams were selected, along with all three outcomes: better buyer matching, stronger coaching and fewer missed opportunities. The shared agent workflow is prioritized first; the other goals remain in the phased roadmap.
- Agents enter property details themselves for the MVP. No listing feed, market coverage, external account, uploaded inventory or automatic availability refresh is assumed.
- Properties and shortlists are private to their owning agent initially. A shared company property library is not assumed, and managers do not gain access to private requirements or notes through matching.
- USD remains the budget/price currency. Recorded budget bounds, preferred areas and property types, and minimum bedroom/bathroom counts are compared explicitly. Missing criteria remain unknown; changing requirements requires reviewing existing shortlist fit again.
- Area and property-type comparisons use the supplied categories or names; geographic proximity, travel times and neighborhood aliases are not inferred.
- Free-text must-haves and deal-breakers require agent review. Matching uses property facts and buyer-stated housing needs, not demographic traits, inferred financial eligibility or an opaque prediction of purchase likelihood.
- Next-action guidance is based on recorded workflow gaps and remains advisory. It does not send messages, book appointments or alter existing email schedules on its own.
- Existing records, permissions, sign-in behavior, public prototype, pricing and email safeguards remain intact. No hosting/domain change, new billing, legal-page work or publication is included in this feature proposal.
- Competitors already offer matching and follow-up automation, including [Lofty's buyer matching](https://help.lofty.com/hc/en-us/articles/55829521140507-Buyer-Matching-Tool) and [Follow Up Boss's Smart Lists and Action Plans](https://help.followupboss.com/hc/en-us/articles/9992319671831-Kickstart-your-Follow-Up-Boss-in-2026). The proposed positioning is clearer decisions and easier follow-through for smaller operators, not an unsupported claim of uniqueness or guaranteed superiority.
