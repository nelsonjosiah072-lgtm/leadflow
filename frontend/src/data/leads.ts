import { addDays, format, subDays, subHours } from "date-fns";
import type { AgentId, Lead, LeadSource, LeadStatus } from "./types";

// Fictional prospects for the prototype. Dates are relative to "now" so the demo always looks current.
type Seed = [
  name: string,
  email: string,
  phone: string,
  source: LeadSource,
  agent: AgentId,
  status: LeadStatus,
  hoursSinceContact: number,
  followUpInDays: number | null,
  interest: string,
  tags: string[],
  notes: string,
];

const SEEDS: Seed[] = [
  ["Olivia Bennett", "olivia.bennett@example.com", "(612) 555-0142", "Website", "sarah", "New", 1, 1, "3BR home in Edina · $480–520K", ["First-time buyer"], "Submitted the home valuation form. Prefers text messages after 5 PM."],
  ["Marcus Lee", "marcus.lee@example.com", "(651) 555-0187", "Zillow", "sarah", "Contacted", 5, 2, "Condo in North Loop · $350K", ["Relocating"], "Moving from Chicago in August. Wants walkable neighborhood near the river."],
  ["Priya Shah", "priya.shah@example.com", "(763) 555-0119", "Referral", "james", "Qualified", 20, 3, "4BR in Plymouth · $650K", ["Pre-approved", "Referral"], "Referred by the Hendersons. Pre-approved with a local credit union."],
  ["Ethan Brooks", "ethan.brooks@example.com", "(952) 555-0164", "Google Ads", "emily", "Qualified", 28, 0, "Sell + buy in St. Louis Park", ["Seller"], "Needs to sell current townhome before purchasing. Discuss listing timeline."],
  ["Hannah Kim", "hannah.kim@example.com", "(612) 555-0133", "Facebook Ads", "david", "Appointment", 30, 2, "2BR condo in Uptown · $300K", ["Investor"], "Showing booked for Thursday at 2:30 PM. Interested in rental potential."],
  ["Daniel Ortiz", "daniel.ortiz@example.com", "(651) 555-0108", "Zillow", "michael", "Converted", 120, null, "Lake home in Minnetonka · $890K", ["Closed"], "Offer accepted. Closing scheduled for next month."],
  ["Grace Nguyen", "grace.nguyen@example.com", "(763) 555-0176", "Website", "james", "New", 3, 1, "Starter home in Richfield · $320K", ["First-time buyer"], "Downloaded the buyer's guide. No agent yet."],
  ["Ryan Walsh", "ryan.walsh@example.com", "(952) 555-0129", "Referral", "sarah", "Contacted", 52, -1, "Townhome in Bloomington · $410K", ["Referral"], "Left voicemail twice. Try email next."],
  ["Sofia Rossi", "sofia.rossi@example.com", "(612) 555-0151", "Google Ads", "emily", "Appointment", 26, 1, "Listing consult · Linden Hills", ["Seller"], "Listing appointment set. Bring comparable sales for Linden Hills."],
  ["Noah Patel", "noah.patel@example.com", "(651) 555-0193", "Facebook Ads", "david", "New", 2, 0, "Rental property · St. Paul", ["Investor"], "Asked about duplex inventory in Highland Park."],
  ["Ava Johnson", "ava.johnson@example.com", "(763) 555-0137", "Zillow", "michael", "Qualified", 44, -2, "Family home in Maple Grove · $560K", ["Pre-approved"], "Wants good school district. Follow-up overdue — send updated listings."],
  ["Lucas Meyer", "lucas.meyer@example.com", "(952) 555-0148", "Website", "james", "Contacted", 70, 4, "New construction · Lakeville", ["New construction"], "Comparing builders. Schedule model home tour."],
  ["Chloe Davis", "chloe.davis@example.com", "(612) 555-0172", "Referral", "emily", "Converted", 200, null, "Bungalow in Longfellow · $395K", ["Closed", "Referral"], "Closed last week. Ask for a review and referrals."],
  ["Benjamin Clark", "benjamin.clark@example.com", "(651) 555-0115", "Google Ads", "sarah", "Qualified", 18, 2, "Downsizing · Woodbury", ["Seller", "Downsizing"], "Empty nesters. Looking for single-level living."],
  ["Mia Thompson", "mia.thompson@example.com", "(763) 555-0161", "Facebook Ads", "david", "Contacted", 96, -3, "Condo in Northeast · $280K", ["First-time buyer"], "Requested a call back. Follow-up overdue."],
];

export function buildLeads(now = new Date()): Lead[] {
  return SEEDS.map((s, i) => {
    const [name, email, phone, source, agentId, status, hrs, fu, interest, tags, notes] = s;
    const id = `LD-${1040 + i}`;
    const last = subHours(now, hrs);
    const created = subDays(last, 3 + (i % 5));
    return {
      id,
      name,
      email,
      phone,
      source,
      agentId,
      status,
      lastContact: last.toISOString(),
      nextFollowUp: fu === null ? "" : format(addDays(now, fu), "yyyy-MM-dd"),
      interest,
      tags,
      notes,
      timeline: [
        { id: `${id}-t3`, at: last.toISOString(), text: `Last contact logged — status ${status}`, kind: "contact" },
        { id: `${id}-t2`, at: subHours(created, -2).toISOString(), text: "Lead assigned", kind: "assigned" },
        { id: `${id}-t1`, at: created.toISOString(), text: `Lead captured from ${source}`, kind: "created" },
      ],
    };
  });
}
