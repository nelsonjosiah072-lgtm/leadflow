from models.live_leads import Priority

def priority_for(lead: dict) -> Priority:
    """Transparent readiness heuristic, not a trained probability model."""
    if lead["stage"] == "Converted":
        return Priority(level="Highly likely", rank=5, reasons=["Already converted — this is a customer, not an active prospect prediction."])
    score = 50
    reasons = []
    factors = [
        ({"New": -10, "Contacted": 0, "Qualified": 10, "Appointment": 20}.get(lead["stage"], 0), f"Pipeline stage: {lead['stage']}"),
        ({"unknown": 0, "exploring": -15, "ready": 20, "not-interested": -60}[lead["intent"]], {"unknown": "Buying intent not recorded", "exploring": "Still exploring options", "ready": "Ready to move ahead", "not-interested": "Explicitly not interested"}[lead["intent"]]),
        ({"unknown": 0, "soon": 10, "months": 0, "later": -15}[lead["timeframe"]], {"unknown": "Purchase timeframe not recorded", "soon": "Intends to act within 30 days", "months": "Intends to act within 1–6 months", "later": "Timeframe is beyond 6 months"}[lead["timeframe"]]),
        ({"unknown": 0, "ready": 10, "not-ready": -10}[lead["financing"]], {"unknown": "Financing readiness not recorded", "ready": "Financing is ready", "not-ready": "Financing is not yet ready"}[lead["financing"]]),
        ({"unknown": 0, "responsive": 10, "no-response": -15}[lead["engagement"]], {"unknown": "Engagement not recorded", "responsive": "Responding to the agent", "no-response": "No response recorded"}[lead["engagement"]]),
    ]
    for weight, reason in factors:
        score += weight
        reasons.append(reason)
    if lead["intent"] == "not-interested":
        score = 0
    if score >= 80:
        level, rank = "Highly likely", 5
    elif score >= 65:
        level, rank = "Very likely", 4
    elif score >= 40:
        level, rank = "Neutral", 3
    elif score >= 20:
        level, rank = "Unlikely", 2
    else:
        level, rank = "Highly unlikely", 1
    return Priority(level=level, rank=rank, reasons=reasons)