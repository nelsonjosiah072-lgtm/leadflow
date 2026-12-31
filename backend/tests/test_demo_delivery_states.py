"""Unit-level delivery outcomes; sender is mocked only in this test process."""
import os
import uuid
import httpx
import pytest
from fastapi import HTTPException


@pytest.mark.asyncio
async def test_demo_delivery_state_machine(monkeypatch):
    from lib import demo_enquiries as service
    from lib.db import db
    from email_guard import _assert_safe_email
    from models.demo_enquiries import DemoEnquiryCreate
    assert os.environ["CLERK_SECRET_KEY"].startswith("sk_test_")
    owner = "demo-unit-" + uuid.uuid4().hex
    calls = []
    mode = {"value": "partial"}
    async def identity(_): return {"email": "delivered@resend.dev", "name": "Unit Test"}
    async def limit(*_): return None
    async def sender(**kwargs):
        _assert_safe_email(kwargs["subject"], kwargs["html"])
        calls.append(kwargs)
        if mode["value"] == "partial" and kwargs["to"] == ["delivered@resend.dev"]:
            raise HTTPException(422, "Explicit rejection")
        if mode["value"] == "timeout":
            raise httpx.ReadTimeout("Simulated uncertain acceptance")
        return "mock-provider-id"
    monkeypatch.setattr(service, "verified_identity", identity)
    monkeypatch.setattr(service, "rate_limit", limit)
    monkeypatch.setattr(service, "send_email", sender)
    repo = service.DemoRepository(owner)
    try:
        body = DemoEnquiryCreate(request_id=str(uuid.uuid4()), full_name="Preview <name>", company="Unit test <company>", agents="Just me")
        receipt = await repo.create(body)
        same = await repo.create(body)
        assert receipt.id == same.id
        partial = await repo.send(receipt.id)
        assert partial.notification_status == "accepted" and partial.confirmation_status == "failed" and partial.can_retry
        assert calls[0]["to"] == ["nelsonjosiah072@gmail.com"]
        assert "&lt;name&gt;" in calls[0]["html"] and "<name>" not in calls[0]["html"]
        mode["value"] = "success"
        success = await repo.send(receipt.id)
        assert success.notification_status == success.confirmation_status == "accepted"
        assert sum(call["to"] == ["nelsonjosiah072@gmail.com"] for call in calls) == 1
        count = len(calls)
        await repo.send(receipt.id)
        assert len(calls) == count
        unknown = await repo.create(DemoEnquiryCreate(request_id=str(uuid.uuid4()), full_name="Unknown test", company="Unit unknown", agents="Just me"))
        mode["value"] = "timeout"
        uncertain = await repo.send(unknown.id)
        assert uncertain.notification_status == "unknown" and uncertain.confirmation_status == "pending" and not uncertain.can_retry
        count = len(calls)
        await repo.send(unknown.id)
        assert len(calls) == count
    finally:
        await db.demo_enquiries.update_many({"owner_id": owner, "env": service.ENV}, {"$set": {"test_completed": True}})