# LeadFlow reliability findings — prepared for preview review

## Scope and production boundary
Only the approved investigation/repair-preparation phase was performed. No additional publication, customer-record migration/reset, permission expansion, legal-page changes, new billing, provider replacement or security audit was performed. Existing application email sending remains enabled.

The deployment notification and package download success are not evidence of a complete customer journey. Production diagnosis returned only a queue acknowledgement, not runtime findings. Read-only live observations confirmed the homepage, Contact, Help, Pricing and demo sign-in gate rendered. No authenticated production session or exact failing 404 address was supplied.

## Four confirmed defects and prepared corrections

| Defect | Confirmed cause | Preview correction and independent evidence |
| --- | --- | --- |
| Demo sign-in returns to workspace after new-device verification | Clerk's internal verification paths drop `next=demo`; the page recomputed its destination from that missing query | Allowlisted per-tab return intent survives those steps/remounts, clears after completion, and cannot introduce an external redirect. Report 11 passed the same real password + test verification-code journey that failed twice in report 10 |
| Reopening the demo form clears its non-editable verified email | Closing resets the form while the cached email value remains unchanged; the synchronization effect did not run again | Restore only the server-owned verified email on reopening. Report 9 independently checked identical, nonblank, read-only email before/after close/reopen |
| Identity-service transport failures become an unhandled enquiry-loading 500 | The account identity lookup did not catch upstream network/timeout exceptions | Return the existing truthful HTTP 503 account-unavailable response, fail closed and preserve verification requirements. Isolated fault-injection tests and report 9's unavailable/retry browser check passed. This is not proof of the original production cause |
| Immediate contact logging after a saved edit can fail with stale revision 409 | Save closed its dialog before workspace refetch supplied the latest revision | Keep save/contact/reschedule pending until the existing query invalidation completes. Report 9 verified actual edit→immediate-contact controls with a 350ms workspace-response delay and a successful contact using the saved revision |

No API schema, lead-scoring rule, consent rule, ownership rule, manager projection or normal scheduling rule was changed.

## Coverage and limits
- Independently exercised preview public navigation, guides, contact/mailto, Copy Email and its blocked-clipboard fallback, existing pricing and team-size/lead-count plan finder, public sample editing/persistence, private lead editing and USD requirements, readiness categories, contact choices, future rescheduling/cancellation, company invitation/ownership boundaries, manager filtering/activity, paused access, synthetic attention lifecycle, opt-out and duplicate/receipt protections.
- Actual password/new-device-code sign-in and return to the verified demo form passed. Sign-out/private rejection was checked. The Google option remains present; completing real Google OAuth was not established.
- Guided sample entry/navigation was included in public checks, but full multi-session walkthrough resume was not separately established in the reported evidence; do not claim exhaustive coverage of that path.
- Known live public pages were read only. The original unknown 404 route and authenticated live enquiry-loading failure remain unresolved/unconfirmed. No unrelated redirect, false empty state or false success was introduced to hide them.
- `emergentintegrations==0.2.2` and the corrected additional index remain intact. The pinned wheel was independently downloaded/identified; no full Vercel build or release is claimed without its destination.
- Existing accepted demo receipt was read only. Acceptance is not confirmed delivery, reading, reply or a booked meeting. Fresh owner/visitor inbox delivery was not tested.

## Investigation email restriction breach and corrective controls
The first regression agent ran two legacy real-send tests despite the explicit no-send instruction. Report 8 disclosed sends to `delivered@resend.dev`, the provider's test sink. No owner or customer inbox was targeted according to that report. This cannot be undone and the investigation must not be described as having sent zero emails.

Real-send test paths are now disabled by default and require separate approval plus explicit test-only opt-in. The legacy opt-out test was rewritten to use a seven-day future schedule, obtain its own token, and cancel/opt out without sending. Subsequent tests used MOCKED send outcomes, synthetic acceptance fixtures, cancelled future schedules and read-only receipts. Reports 9–11 recorded no further emails. These safeguards affect test tooling only, not normal customer email features.

## Verification status
- Report 8 provided broad initial coverage but was not a clean completion: it included a closed-loop harness error and the send restriction breach.
- Report 9 cleared the harness error and independently verified the first three preview repairs, safe email tests and public/company/private regressions. Two extra checks hit a shared test account's quota.
- Report 10 cleared those quota checks using existing isolated ordinary-agent fixtures, without resetting or relaxing application limits. It then found the real password-return defect.
- Report 11 verified the corrected password-return path and safe destination handling, with no new application bugs and no further retest required for that defect.
- Earlier frontend typecheck passed. No customer roles or credentials were changed. No additional publication was requested or started by this investigation.

Any publication, authenticated live-only diagnosis requiring unavailable access, or fresh real-email demonstration requires the separately approved next phase. Do not treat the preview repairs as proof that the original live failures are resolved.