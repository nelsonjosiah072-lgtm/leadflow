import os
from html import escape
import httpx
from fastapi import HTTPException
from email_guard import _assert_safe_email

EMAIL_FROM_NAME = "LeadFlow"
MESSAGES = {
    "New": "Thank you for your property enquiry. Please reply with any updates to your requirements so your agent can help with the next steps.",
    "Contacted": "Following up on your property enquiry: please reply with any questions or changes to your requirements so your agent can assist.",
    "Qualified": "Your agent is reviewing the requirements you shared. Please reply to discuss the next steps for your property enquiry.",
    "Appointment": "Your enquiry has moved to the appointment stage. Please reply to agree on a suitable time with your agent. This email does not confirm a booking.",
}

def email_content(name: str, stage: str, origin: str, token: str):
    subject = "An update on your property enquiry | LeadFlow"
    html = f'''<table role="presentation" width="100%" style="background:#F8FAFC"><tr><td style="padding:32px;font-family:Arial,sans-serif;color:#334155">
<h1 style="font-size:24px;color:#101C31">LeadFlow</h1><p>Hi {escape(name)},</p><p>{MESSAGES[stage]}</p>
<p>Reply to this email to reach the agent managing your enquiry.</p>
<p style="font-size:12px;color:#64748B">Sent by LeadFlow in response to your property enquiry. We never ask for passwords or payment details by email.</p>
<p><a href="{escape(origin, quote=True)}/unsubscribe/{escape(token, quote=True)}">Stop automated enquiry updates</a></p></td></tr></table>'''
    return subject, html

async def send_email(*, to: list[str], subject: str, html: str, reply_to: str, idempotency_key: str) -> str:
    _assert_safe_email(subject, html)
    key = os.environ.get("EMERGENT_EMAIL_KEY")
    if not key:
        raise HTTPException(503, "Managed email is not configured")
    base = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
    payload = {"to": to, "subject": subject, "html": html, "from_name": EMAIL_FROM_NAME, "contact_email": reply_to, "idempotency_key": idempotency_key}
    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.post(f"{base.rstrip('/')}/api/v1/email/send", headers={"X-Email-Key": key}, json=payload)
    if response.status_code == 202:
        return response.json().get("id", "")
    try:
        code = response.json().get("code")
    except ValueError:
        code = None
    if code in {"insufficient_credits", "integration_disabled", "daily_limit_reached"}:
        raise HTTPException(503, "Email paused: check the app's managed email balance or sending limits.")
    if response.status_code == 422:
        raise HTTPException(422, "Recipient or message rejected by the email provider.")
    if response.status_code == 429:
        raise HTTPException(429, "Email provider rate limit reached. Try later.")
    raise HTTPException(502, "Email provider did not accept this message.")