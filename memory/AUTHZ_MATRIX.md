# Company and enquiry authorization contract

Identity remains managed Clerk. Every protected request derives user ID from the verified session; company and role are loaded from `users` for the current preview/live environment. No caller may supply company, owner, sender, role or recipient metadata through lead/enquiry payloads. No platform-wide admin is created.

| Principal / action | Scope and expected result |
| --- | --- |
| Unaffiliated verified account creates company | Atomically claims one new company for itself as manager, only after explicit sharing acknowledgement. Cannot claim or name another company's ID |
| Invited account accepts | Verified primary email must match pending, unexpired invitation. Explicit all-lead-activity sharing acknowledgement; one immutable company affiliation. Another company's member cannot join/switch |
| Active agent or manager edits personal lead workspace | Owner ID AND current company (including owner-bound legacy unassigned rows) AND environment. No colleague editing, even for managers. Foreign/mismatched tenant IDs return 404 |
| Company manager reads overview/details | Current active manager only. Company member owner IDs AND same company/legacy predicate before filtering, pagination, grouping or event expansion. Explicit summary DTO excludes prospect emails, notes, consent notes, property requirements and private contact notes |
| Agent reads manager overview/users/invitations | 403, regardless of requested IDs or query filters |
| Manager grants role / pauses access | Target must belong to same company/environment. Re-check actor after per-company mutation lock; revision required. Cannot change own manager access. Only manager/agent roles; no global escalation |
| Paused member | No private lead read/write/send. Remains in same company; cannot create/join a new company. Company identity/status only remain visible to that account. Company managers retain scoped oversight |
| Scheduler service | Claims current-environment job, loads active owner's scoped lead, requires exact job/lead company binding and existing consent/opt-out/revision/schedule checks. Accepted automated email is not logged agent contact |
| Prospect unsubscribe link | Bounded capability for exactly one owner/lead; works even when that owner's company access is paused. No listing or other record operations |
| Demo-enquiry visitor | Verified sign-in; recipient comes from verified Clerk identity and is persisted server-side. Fixed owner notification address. Read/send use owner+environment+ID; company manager status grants no access to another user's enquiries |
| Anonymous visitor | Public pages/demo-context only; no lead, company, user, invitation, enquiry create/read/send access |

Mandatory regression cases: no token; same-company other owner; two isolated companies including manager vs manager and agent vs foreign company; guessed invitation/lead/job/enquiry IDs; input privilege injection; paused actor; promotion/demotion; stale revisions; manager self-demotion; user already bound to another company; wrong verified invitation email; private fields absent from manager responses; company-scoped aggregation and recent activity; opt-out after suspension; scheduled acceptance flag then a later manual contact clears it. Test fixtures only, never existing customer records.