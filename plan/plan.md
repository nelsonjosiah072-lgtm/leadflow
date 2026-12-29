# LeadFlow: Real Estate Lead Management SaaS (Website + Interactive Prototype)

A premium marketing website, pricing page and fully interactive dashboard prototype for LeadFlow, a lead management platform for real estate agents, teams and brokerages.
Everything leads to one action, **Book a Demo**. All data is fictional and the product runs entirely in the browser.

## Who it's for
- **Primary audience:** real estate brokers and team leaders like the persona Michael Anderson (Anderson Realty Group, Minneapolis, 5 agents). They want every lead, follow-up and agent in one place.
- **Secondary audience:** independent agents and growing brokerages who are comparing plans.
- **Presenter use:** the prototype should be good enough to show a broker in a live sales demo.

## Core features and experience

### Marketing website (`/`)
Sections appear in this order, using the exact copy from the brief:
1. **Sticky navigation**
   - Logo mark and links for Features, How It Works and Benefits, which smooth-scroll to their sections.
   - A Pricing link that goes to `/pricing`.
   - A Book a Demo button.
   - On mobile, a slide-out menu.
2. **Hero**
   - Headline, supporting copy, Book a Demo and the microcopy line.
   - The centerpiece is a detailed, realistic dashboard preview showing stats, pipeline, recent activity, upcoming follow-ups and assigned agents.
3. **Problem**: four cards (Scattered Leads, Missed Follow-Ups, No Team Visibility, Manual Lead Management).
4. **Features**: six cards, each with a small product-style preview:
   - Lead management
   - Sales pipeline
   - Follow-ups
   - Team
   - Reports
   - Automation, labeled as a proposed concept
5. **Product showcase**
   - A large dashboard mockup with sidebar, "Good morning, Michael.", the five stat cards (248 / 32 / 86 / 54 / 12), the 5-stage pipeline, recent activity and upcoming follow-ups.
6. **Social proof**
   - Audience strip.
   - Four metric cards labeled "Illustrative prototype figures."
   - Three testimonials labeled "Fictional examples," shown with initial-based avatars.
   - No logos and no review badges.
7. **How It Works**
   - Capture → Organize → Follow Up, joined by a visual connector.
   - Example lead sources: Website, Zillow, Referrals, Facebook Ads and Google Ads, labeled as examples rather than live integrations.
8. **Benefits**: four cards.
9. **Pricing preview**
   - Solo $49, Team $149 (Most Popular, strongest emphasis) and Brokerage $299.
   - Labeled "Proposed prototype pricing," with a link to `/pricing`.
10. **Objection banner + FAQ**
    - The "You Didn't Get Into Real Estate to Manage Spreadsheets." banner with Book a Demo.
    - An accessible 10-question accordion: keyboard operable, chevron, smooth expand and clear active state.
11. **Final CTA**: dark navy section, "Stop Letting Good Leads Slip Away."
12. **Footer**
    - Four columns. Product links scroll or navigate.
    - Book a Demo opens the modal.
    - About, Contact, Help Center, Privacy Policy and Terms open simple pages clearly marked "Placeholder — not yet created."

### Pricing page (`/pricing`)
- A working monthly/annual toggle: $490, $1,490 and $2,990 per year, marked "≈ 2 months free."
- Three plan cards, with Team highlighted.
- A grouped feature comparison table covering all 15 rows from the brief, using checkmarks. It scrolls sideways on mobile.
- A 7-question pricing FAQ with careful wording. Where a policy is unknown, the answer says it can be discussed during a demo.
- A closing CTA: "Ready to Get Your Leads Organized?"

### Demo booking modal (shared everywhere)
- Every Book a Demo button opens the same modal.
- **Fields:** Full Name, Work Email, Company Name and Number of Agents (5 options).
- **Validation:** inline errors for required fields and email format.
- **Submitting:** a short loading state, then the success message "Thanks! Your demo request has been recorded in this prototype."
- Nothing is sent anywhere. The modal can be closed and is usable on mobile.

### Interactive dashboard (`/dashboard`)
- **Layout**
  - Persistent sidebar with Overview, All Leads, Pipeline, Follow-Ups, Team, Automation, Reports and Settings.
  - On mobile, the sidebar becomes a slide-out drawer.
  - Header shows the greeting, today's date, a "Demo data" badge and a profile menu.
- **Overview**
  - Stat cards with trend chips labeled illustrative.
  - Pipeline summary, activity feed, upcoming follow-ups and agent snapshot.
- **All Leads**
  - A table of 15 fictional prospects with the columns from the brief.
  - Search, plus filters by status and by source.
  - Sortable columns and pagination.
  - A row actions menu to view, change status or reassign.
- **Lead details panel**
  - A side panel for editing status, agent, notes and next follow-up, with a Save button.
  - Shows an activity timeline, which records each change.
- **Pipeline**
  - Five stage columns with lead cards.
  - Each card can move to another stage from a menu.
- **Follow-Ups**
  - Tabs for Upcoming, Overdue and Completed.
  - Tasks can be marked complete.
- **Team**
  - Five agent cards showing assigned, contacted, qualified and upcoming follow-ups, labeled illustrative.
- **Automation**
  - Illustrative rule cards with on/off toggles: assignment rules, reminder workflows, new-lead notifications and task creation.
  - A visible note says no messages are sent.
- **Reports**
  - Five charts: leads by source, pipeline distribution, leads over time, agent activity and follow-up performance.
- **Settings**
  - Forms for profile, company, team preferences and notifications, each with a Save button.
- **Feedback and persistence**
  - Toasts confirm every action.
  - Changes are kept in this browser, and a "Reset demo data" button restores the originals.
- **No dead controls:** every button does something.

## User flow
1. A visitor lands on `/` and reads the hero, then scrolls through the problem, features and showcase sections.
2. They click Book a Demo from any section, fill in the modal and see the prototype success message.
3. They open Pricing, switch to annual billing, compare plans and click Book a Demo.
4. A presenter opens `/dashboard`.
5. They search for a lead, open its details, change its status and agent, edit notes and save. The table, pipeline and timeline update.
6. They complete a follow-up, browse the Team, Reports and Automation views and adjust settings.
7. After a refresh their changes are still there, and Reset restores the demo data.

## UI/UX feel
- **Overall look:** calm, premium B2B, in the spirit of Linear, Attio or Stripe without copying them.
  - Light slate background (#F8FAFC) with white surfaces.
  - Navy (#101C31) for headings and dark sections.
  - Blue (#3B82F6) as the single accent.
  - Green (#16A34A) for success.
  - Thin #E2E8F0 borders.
- **Typography:** Geist, with bold, tight headings and readable body text.
- **Shape and motion:** 10–16px corner radius, soft shadows, restrained hover and transition effects, and no heavy gradients or glass effects.
- **Layout:** left-aligned and asymmetric where it helps, with product UI shown instead of stock photos.
- **Mobile:** designed intentionally:
  - Stacked sections and pricing cards.
  - Drawer navigation.
  - Tables that scroll sideways.
  - No sideways page overflow.

## Implementation phases
- **Phase 1 (MVP, built now):** everything above. That covers the marketing site, the pricing page, the shared demo modal, the full interactive dashboard with browser-saved changes, the placeholder pages and responsive behavior.
- **Phase 2:**
  - Store demo requests for real, with an email notification to the sales inbox.
  - Real sign-in for the dashboard.
  - CSV lead import.
- **Phase 3:**
  - Live lead-source connections (website forms, Zillow, ads).
  - Working automation and reminder emails.
  - Multi-user team accounts.
  - Billing.

## Assumptions
- **Framework:** built on this workspace's React setup instead of Next.js. Routes, components, styling and libraries stay the same. Form validation uses React Hook Form + Zod, as requested.
- **Front end only:** no backend, database, sign-in, payments, email, SMS or integrations. Demo requests are not stored or sent.
- **Saved changes:** dashboard edits are saved in the visitor's browser only, and a Reset button restores the demo data.
- **Font:** Geist, rather than Inter.
- **Greeting:** the dashboard greeting stays "Good morning, Michael" as written, and the date indicator shows today's date.
- **Labels on fictional content:** stats, trends, testimonials, team metrics and pricing are visibly labeled as illustrative, fictional or proposed.
- **Lead count:** 15 fictional leads, spread across the five agents and five sources. Follow-ups include past-due, upcoming and completed examples.
- **Footer pages:** About, Contact, Help Center, Privacy and Terms are simple placeholder pages, clearly marked as not yet created.
- **Logo:** a simple custom mark (flowing-lines / workflow icon) built in code.
- **Page title:** the browser tab title and description are updated to LeadFlow.
