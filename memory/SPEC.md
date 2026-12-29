# LeadFlow — frontend-only real estate SaaS prototype

## Scope and implementation
- React 19 / Vite / TypeScript / Tailwind v4, approved adaptation from the original Next.js brief. Existing Router and Sonner remain mounted in App/main. Geist typography, navy #101C31 and blue #3B82F6.
- Product has NO backend data calls, database records, authentication, payments, email/SMS, imports, CRM integrations, or operational automation. Template backend remains untouched; `/api/` is only used as an ingress smoke check.
- `/`: complete marketing sections, fictional dashboard previews, testimonials and illustrative figures, proposed pricing, accessible FAQ, shared Book a Demo modal.
- `/pricing`: monthly ($49/$149/$299) and annual ($490/$1490/$2990) proposed pricing, 15-feature comparison, pricing FAQ.
- `/about`: company overview linked from Company > About in the footer. Describes LeadFlow's purpose, Capture/Organize/Follow-up workflow, three product principles, and audience (agents, teams, brokerages). Prominent prototype disclosure; no invented founders, company history, customers, results, or operational integration claims. Book a Demo uses the existing shared local-only modal. Dedicated page title, responsive layout.
- `/contact`, `/help`, `/privacy`, `/terms`: clearly labeled placeholders, not actual policies. Catch-all page exists.
- Every primary conversion CTA is Book a Demo. Shared modal validates name/email/company/team size locally and shows the exact prototype-only success message; no request leaves the browser.

## Dashboard
`/dashboard`, query parameter `view=leads|pipeline|followups|team|automation|reports|settings` (absent defaults to overview). All eight sidebar sections functional; mobile Sheet navigation, profile menu, date indicator, reset confirmation, and toasts.
- `lib/dashboard-store.ts` owns browser-only state. Versioned localStorage key `leadflow-workspace-v1`, runtime validation via Zod, fallback to seed on invalid data. Storage unavailable -> explicit visit-only notice. Dates are anchored to the browser's local demo initialization time and labeled Demo date; no server date dependency for this frontend-only prototype.
- 15 fictional leads LD-1040…LD-1054 from `data/leads.ts`. Example Olivia Bennett (LD-1040), source Website, Sarah assigned, New. Sources Website/Zillow/Referral/Facebook Ads/Google Ads are examples only. Emails use example domains and phone numbers are fictional.
- 5 agents: Michael Anderson, Sarah Mitchell, James Carter, Emily Roberts, David Thompson.
- 16 seeded tasks FU-200…FU-215: 13 pending and 3 completed. Three pending tasks before the demo date are overdue. FU-200 is Ethan Brooks's listing timeline task, due on demo date. All task views use the same anchored demo date.
- Overview fixed portfolio numbers 248 total, 32 new, 86 contacted, 54 qualified, 12 due explicitly illustrative and separate from the editable sample. Reports and team portfolio metrics explicitly fictional/static; team also displays a live count of editable assigned prospects.
- All Leads: search name/email/phone/interests/tags, status/source filters, all seven data columns sortable, 8-row pagination, empty states, accessible open actions.
- Detail Sheet: editable status, assigned agent, notes, next follow-up, save/cancel. Changes record timeline/activity. Reassignment synchronizes pending task agents. Changing next date reschedules first pending task or creates one; clearing removes that lead's pending tasks (explained in UI).
- Pipeline: five columns New/Contacted/Qualified/Appointment/Converted with all 15 sample cards, stage selects and details. Horizontal contained scrolling on small screens.
- Follow-Ups: Upcoming/Overdue/Completed, mark complete, open related lead; completion updates lead timeline and next date, no messages sent.
- Automation: 8 persistent preview switches for assignment, reminders, notifications, task creation. Explicitly not executing.
- Reports: five Recharts visualizations: source, pipeline, leads over time, agent activity, follow-up performance. Fixed fictional portfolio snapshots, not live analytics.
- Settings: profile/company/team/notification preferences; save locally; profile/company reflect in shell.
- Reset requires confirmation and restores all seed data/settings; re-anchors demo date.

## Authentication
None, as requested. No credentials or roles; Michael is a fictional persona, not a logged-in real user. Do not add integrations or keys.

## Current repair
Original blocker: App.tsx imported an absent pages/Dashboard.tsx, breaking all routes. Implemented the missing Dashboard page and its supporting components/store instead of removing the route or adding a placeholder.
Verification passed through https://leadflow-193--5efat56g.preview.emergentagent.com: Company > About navigation, new overview/disclosures, Book a Demo local validation/success, dashboard opening, Olivia Bennett status/agent/notes editing and persistence after reload, task completion, and reset. Desktop (1440px) and mobile (390px) About screenshots captured with no horizontal mobile overflow. Browser pass recorded no console/page errors or HTTP failures. `yarn typecheck` and production `yarn build` both passed (only a non-blocking bundle-size advisory). Public `/api/` returned 200 and the expected message, and a nonexistent API route returned the expected 404. No new backend routes were created. Additional dashboard/report/pricing paths were not exhaustively browser-tested in this pass.