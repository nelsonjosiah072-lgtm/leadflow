# LeadFlow — Guided Product Walkthrough

An optional, hands-on walkthrough that helps visitors understand LeadFlow by managing one fictional real estate prospect.
The experience demonstrates lead ownership, pipeline progress, and follow-up completion while keeping Book a Demo as the primary conversion goal.

## Who it's for
- Real estate brokers evaluating whether LeadFlow would give them clearer team visibility.
- Independent agents and team members exploring the product without a salesperson.
- First-time visitors who need a clear starting point rather than another feature list.

## Core features and experience

### Recommendation based on the existing website
The live homepage already explains the product, shows detailed dashboard previews, and links to the interactive workspace. The dashboard presents a substantial set of sample information, but the reviewed content does not give visitors a guided first task. The next addition should demonstrate an outcome rather than expand the marketing page with more sections.

### Optional welcome and tour entry
- Add a compact welcome card in the dashboard offering a guided walkthrough or free exploration. Do not automatically open a blocking tour.
- Explain what visitors will accomplish: organize a prospect, establish clear ownership, and complete a follow-up.
- Keep existing website-to-dashboard links and existing Book a Demo buttons. Present the tour as secondary product navigation, not a competing primary conversion offer.
- Make the walkthrough available again from a clearly labeled dashboard help control.

### Four hands-on steps
1. **Find a prospect:** search for and open one fictional sample lead. Explain how source, contact details, and history stay together.
2. **Give the lead an owner:** change the assigned agent, add a short note, and save. Explain how this makes responsibility and context clear.
3. **Move the opportunity forward:** change the same prospect's pipeline stage and show where that change appears.
4. **Finish the next action:** find the prospect's follow-up and mark it complete. Explain that this updates the prototype only and sends no message.

Use real existing dashboard controls rather than a separate animated imitation. The visitor performs every edit; the tour does not silently change records. Each step is marked complete only when its action succeeds. Skipped steps remain labeled as skipped.

### Helpful guidance without trapping the visitor
- Show one short instruction at a time, highlighting the relevant control without covering it.
- Include progress, Back, Skip step, and Exit controls. Restore the relevant view when returning to a previous step.
- Save tour progress in the same browser and offer a choice to resume or restart the walkthrough.
- Restarting the walkthrough resets only the guide, not lead edits or completed tasks. Keep the existing, separately confirmed Reset demo data action.
- Respect previously edited records. If the original task is already complete, acknowledge that state and allow the visitor to continue. If no pending follow-up exists, explain how to schedule one using the existing lead details controls instead of resetting data.

### Clear explanation of what is real within the prototype
- Explain early that the portfolio totals are illustrative, while the sample prospect list can actually be edited.
- Distinguish editable records from fixed reporting examples and non-operational automation previews.
- Show a short completion recap reflecting the actions actually performed, with a Book a Demo button opening the existing modal and a quieter option to continue exploring.
- Retain the exact local-only demo success message: “Thanks! Your demo request has been recorded in this prototype.” No meeting is scheduled and nothing is sent to a sales team.

## User flow
1. A visitor enters the dashboard from the website or a direct link.
2. A welcome card explains the sample workspace and offers the optional tour or free exploration.
3. The visitor follows four small tasks on the same fictional prospect, seeing each saved change in context.
4. The guide can be skipped, exited, revisited, or resumed without losing local lead edits.
5. A recap explains the workflow demonstrated. Book a Demo opens the existing prototype form; continuing exploration returns to the normal workspace.

## UI/UX feel
- Preserve LeadFlow's navy, blue, white, and slate palette, Geist typography, restrained motion, and professional SaaS layout.
- Keep instructions short, practical, and written for real estate professionals rather than technical users.
- On larger screens, use compact contextual guidance beside the relevant control. On mobile, use a compact instruction panel that leaves the active form or task usable.
- Support keyboard navigation, visible focus, readable contrast, reduced motion, and clearly labeled exit controls.
- Avoid gamification, confetti, forced onboarding, autoplay media, or additional competing conversion banners.

## Implementation phases

### Phase 1 — MVP: one guided prospect journey
Build only the optional welcome card, four-step interactive walkthrough, progress and resume behavior, replay access, prototype explanations, and accurate completion recap. Preserve existing marketing pages, pricing, the About page, and normal dashboard exploration.

### Phase 2 — Role-based exploration, not included now
Offer separate agent and broker walkthroughs. Agent guidance emphasizes daily follow-ups; broker guidance emphasizes assignments and team visibility. Add optional short explanations for reports and automation previews.

### Phase 3 — Presentation tools, not included now
Add selectable fictional demonstration scenarios and a printable walkthrough recap for sales presentations. Keep any feedback collection local unless a separate live integration is explicitly requested and approved.

## Assumptions
- The selected priority is helping visitors explore the product without a salesperson, not adding more marketing sections or live lead-management services.
- This is an enhancement of the existing LeadFlow experience, not a redesign or replacement.
- All customer names, companies, testimonials, metrics, and records remain fictional and clearly identified as illustrative. No verified customer claims or company history are invented.
- The walkthrough uses one existing sample prospect by default and preserves visitors' previous edits.
- Book a Demo remains the only primary conversion CTA. Tour controls are secondary navigation and task controls.
- The product remains frontend-only: no login, database, payments, real booking, email, SMS, live imports, operational automation, or external integrations are added.
- Tour progress and dashboard changes remain local to the current browser; they do not synchronize across devices.
- No GitHub repository changes or connector actions are part of this proposal.
- The paused security audit is not resumed or treated as completed by this recommendation.
- The review considered the rendered text of the live homepage and dashboard overview, leads, and follow-up views. It was not a visual audit, security audit, or exhaustive interaction assessment.
- Only Phase 1 is proposed for the next build. Phases 2 and 3 are future options, not included scope.
