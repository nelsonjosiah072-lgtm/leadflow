# LeadFlow — Focused Live-Site Repair

LeadFlow helps real estate companies manage private leads, prioritize follow-ups and review company activity.
This repair restores the affected live pages and demo-enquiry experience without redesigning the product or changing access permissions.

## Who it's for
- Visitors requesting a LeadFlow demonstration.
- Authorized users accessing their existing demo-enquiry information.
- Existing companies and agents whose records and working features must remain unchanged.

## Core features and experience
- Resolve the reported page-not-found error on the affected LeadFlow journey rather than masking errors with an unrelated redirect.
- Restore the demo-enquiry screen that currently reports “Unable to load demo enquiries” and “Could not complete this action.”
- Preserve existing email/password and Google sign-in. Demo requests continue to use the visitor's verified email, not an arbitrary recipient.
- Keep the existing real notification to nelsonjosiah072@gmail.com and confirmation to the verified visitor. No replacement email service or new account setup is proposed.
- Preserve duplicate-send protections. Previously accepted notifications must not be resent as a side effect of recovery.
- Display actual enquiry and email states. Email acceptance is not proof of delivery, and an enquiry is not a booked meeting.
- Preserve company separation, individual lead ownership and existing restrictions on who can see enquiry information. No new administrator access is introduced.
- Make the necessary repair available on the live site, including a production update if required.

## User flow
1. A visitor opens LeadFlow and selects Book a Demo without encountering the reported missing page.
2. A signed-out visitor completes the existing secure sign-in process and returns to the demo form.
3. The visitor submits an enquiry using their verified email and receives an accurate status, without duplicate notifications or a false booking confirmation.
4. An authorized user opens the affected enquiry screen and sees the information they are permitted to view, a genuine empty state, or a truthful recovery message—not a false success.

## UI/UX feel
- Retain the existing navy-and-blue styling and mobile-friendly layouts.
- Keep familiar navigation and controls; no redesign or new dashboard.
- Preserve entered information where safe and distinguish unavailable information from an empty list.
- Do not hide a failed operation behind a success message.

## Implementation phases

Only Phase 1 is included in the current approval. Later phases require separate approval.

### Phase 1 — MVP: restore the live journey
Address the confirmed causes of the reported 404 and demo-enquiry failure with the smallest necessary repair. Restore the existing signed-in enquiry experience and publish the necessary correction. Preserve all existing customer data, permissions and email safeguards.

### Phase 2 — clearer recovery guidance, deferred
Improve customer-facing explanations for expired sign-in, temporary service interruptions and failed enquiry actions beyond what is necessary for the immediate repair.

### Phase 3 — remaining launch work, deferred
Address the previously discussed legal-page templates and remaining customer-facing launch disclosures through a separate proposal. No legal-page changes are included in this repair.

## Assumptions
- The affected site is https://leadflow-193.emergent.host, as confirmed by the user. The exact failing page address was not supplied.
- The 404 and enquiry-loading error may have different causes; a shared cause is not assumed.
- A public read retrieved the homepage and a sign-in preparation message at /demo. These observations do not establish the cause or prove the authenticated journey works.
- The cause remains unconfirmed because authenticated production diagnosis is not available in the current planning session. This proposal does not claim the issue is fixed.
- “Quick working version” means repairing the existing live experience, not replacing it with a mock form or disabling authentication.
- No records are deleted or reset, no permissions are broadened, and no existing email sends are replayed to make the error disappear.
- Existing lead scoring, property requirements, scheduling, company invitations, pricing and public sample data remain unchanged.
- New features, billing, a redesign, a security audit and provider replacements are outside Phase 1.
