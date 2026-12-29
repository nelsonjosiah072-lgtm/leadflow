from datetime import datetime, timezone
from lib.dates import today_iso
from lib.lead_priority import priority_for
from models.live_leads import ContactPriority

def utc(value):
    return value.replace(tzinfo=timezone.utc) if value and value.tzinfo is None else value

def contact_priority_for(lead: dict) -> ContactPriority:
    if lead["stage"] == "Converted" or lead.get("unsubscribed") or lead.get("intent") == "not-interested":
        return ContactPriority(score=0, urgency="excluded", reasons=["Converted, opted out, or explicitly not interested — excluded from suggested contacts."])
    likelihood = priority_for(lead)
    # Keep readiness comparable with the existing urgency bonuses: 100 / 60 / 20.
    score = likelihood.rank * 40 - 20
    reasons = [f"{likelihood.level} lead readiness"]
    current = datetime.now(timezone.utc)
    due = utc(lead.get("next_contact_at"))
    if due and due < current:
        days = max(0, int((current - due).total_seconds() // 86400))
        score += 40 + min(days, 14) * 2
        urgency = "overdue"
        reasons.append("Next contact is overdue" + (f" by {days} days" if days else ""))
    elif due and due.date().isoformat() == today_iso("UTC"):
        score += 30
        urgency = "due-today"
        reasons.append("Next contact is due today (UTC)")
    elif due:
        urgency = "upcoming"
        reasons.append("A future enquiry email is already scheduled")
    else:
        last = utc(lead.get("last_contact_at") or lead["created_at"])
        days = max(0, int((current - last).total_seconds() // 86400))
        score += 10 + min(days, 14) * 2
        urgency = "unscheduled"
        reasons.append(f"No next contact scheduled; {days} days since the last logged contact or creation")
    return ContactPriority(score=score, urgency=urgency, reasons=reasons)