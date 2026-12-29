export interface FeatureGuide { id: string; title: string; description: string; view: "focus" | "leads" | "emails"; target: string; steps: { title: string; text: string }[] }
export const FEATURE_GUIDES: FeatureGuide[] = [
  { id: "workspace", title: "Your private workspace", description: "Add real leads without mixing them with the public sample data.", view: "leads", target: "live-add-lead", steps: [
    { title: "Sign in to your own workspace", text: "Each account can access only its own real leads and email history. The public dashboard is a separate, fictional prototype; its records are never copied here." },
    { title: "Add one prospect", text: "Select Add lead and enter a real enquiry contact. Record only what they told you. Creating a lead does not send an email, and example.com addresses are rejected." },
    { title: "Keep permission explicit", text: "Only enable follow-up emails if the person initiated the enquiry and agreed to contact. Record when and how permission was given. Never add bought, scraped, or cold-outreach lists." },
  ] },
  { id: "likelihood", title: "Understand Hot, Warm, and Cold leads", description: "Read the red, orange, and blue ratings to understand buying readiness.", view: "leads", target: "live-priority-summary", steps: [
    { title: "Record readiness, not assumptions", text: "Edit a lead's buying intent, purchase timeframe, financing readiness, and engagement. Leave unknown information as Not recorded; names, demographics, and lead source are not scoring inputs." },
    { title: "Read the three ratings", text: "Hot is red: stronger buying-readiness signals, 65 points or more. Warm is orange: developing or unknown readiness, 40–64 points. Cold is blue: weaker readiness, below 40 points. These are rule-based estimates, not conversion percentages or guarantees. Explicitly uninterested prospects are Cold." },
    { title: "Review the reasons", text: "Save changes to recalculate the rating. Use the Hot, Warm, and Cold tiles to filter, and How ratings work to see the rules. Converted records are already customers and do not count as active prospects. The Guide tab at the top brings you back to these instructions." },
  ] },
  { id: "priorities", title: "Contact the best leads first", description: "Balance customer likelihood with follow-up urgency.", view: "focus", target: "contact-first-panel", steps: [
    { title: "Start with Contact first", text: "The contact list combines likelihood with overdue and due-today follow-ups. A neglected, promising lead can rise above one whose next email is already scheduled for later." },
    { title: "Check why a lead is here", text: "Each card explains its order and shows the next-contact time. Urgency is calculated on the server; Due today uses UTC, while timestamps display in your local timezone. Converted, opted-out, and not-interested leads are excluded." },
    { title: "Record the real conversation", text: "After you actually make contact, select Log contact. The guide never places a call, sends an email, or logs an action for you. Your readiness rating stays separate from the contact-order score." },
  ] },
  { id: "stage-emails", title: "Immediate stage-change emails", description: "Send a permission-based update when a prospect changes stage.", view: "leads", target: "live-leads-panel", steps: [
    { title: "Enable emails for an eligible enquiry", text: "Open Edit, record the prospect's permission, and turn on follow-up emails. The sender is LeadFlow <hey@emergentagent.com>; replies go to your verified sign-in email. Sends use the app owner's Emergent balance." },
    { title: "Read the warning before saving", text: "Changing an active lead's stage displays a real-send warning. Saving sends one fixed enquiry update; your private notes and likelihood rating are never included. Creating a lead or editing notes alone sends nothing." },
    { title: "Check the email log", text: "Converted and explicitly not-interested prospects receive no follow-up. Changing stage cancels any old scheduled next-contact email to prevent a stale duplicate. An email already accepted by the provider cannot be recalled." },
  ] },
  { id: "scheduling", title: "Automatically schedule the next contact", description: "Log a completed contact and let the next enquiry update wait until it is due.", view: "focus", target: "contact-first-panel", steps: [
    { title: "Log a completed contact", text: "Select Log contact after a call, meeting, or email you actually completed. Add an optional private note. For eligible, opted-in leads, Schedule the next enquiry email is selected by default." },
    { title: "Choose the delay", text: "The default is two days after saving; choose one, two, three, or seven days. Saving schedules one email, not an endless sequence. The next contact replaces an older pending schedule rather than adding duplicates." },
    { title: "Control what happens next", text: "Change or cancel a pending schedule from the contact card. Due emails are checked every 15 minutes, even while the app is closed. Sending limits may delay them. Converted leads, permission removal, opt-out, and stage changes cancel obsolete schedules." },
  ] },
  { id: "email-log", title: "Email status, retries, and opt-out", description: "Know what was scheduled, accepted, or stopped.", view: "emails", target: "live-email-log", steps: [
    { title: "Read the status accurately", text: "Scheduled means waiting for the due time. Queued or Sending means processing. Accepted means the provider accepted the request—not confirmed inbox delivery. The last scheduler check is shown in Contact first." },
    { title: "Handle failures without duplicate mail", text: "An explicit failure may offer Retry send. Unknown means acceptance is uncertain; do not resend automatically. Cancelled emails will not run. A new schedule should be created only after reviewing the history." },
    { title: "Respect a prospect's choice", text: "Every enquiry email includes an opt-out link. It needs no sign-in, stops pending automated emails, and cannot be reversed by the owner here. Reply handling remains in your own email inbox; LeadFlow does not read replies automatically." },
  ] },
  { id: "prototype", title: "Explore the public product demo", description: "Try lead editing, pipeline, team, reports, and the original guided tour safely.", view: "leads", target: "live-demo-link", steps: [
    { title: "Open Public prototype", text: "The fictional dashboard has editable sample leads, assignments, notes, tasks, a five-stage pipeline, and local settings. Its totals, team metrics, and charts are illustrative rather than live business reporting." },
    { title: "Try the hands-on walkthrough", text: "Choose Start walkthrough in the public dashboard to follow Olivia Bennett through search, assignment, stage changes, and task completion. Exit, resume, skip, or restart the guide without resetting saved sample edits." },
    { title: "Know what is local", text: "Public automation switches do not run and the public Book a Demo form does not schedule a meeting or email a sales team. Only the separately signed-in workspace manages real contacts and emails." },
  ] },
];