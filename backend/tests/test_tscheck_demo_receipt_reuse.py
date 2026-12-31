"""Criterion 6: reuse the already-accepted real demo enquiry receipt.

Verifies the owner-scoped GET never re-sends (pure read), reports both channels
accepted with the exact no-meeting/unconfirmed-delivery wording, and is rejected
for anonymous/other-user access. DOES NOT call /send and DOES NOT create any new
real owner notification.
"""
import json
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from live_feature_check import bapi, call

RECEIPT_PATH = Path("/tmp/verified-demo-receipt.json")
IDENTITIES_PATH = Path("/tmp/company-test-identities.json")


def test_demo_receipt_reuse_no_resend():
    assert os.environ["CLERK_SECRET_KEY"].startswith("sk_test_")
    assert RECEIPT_PATH.exists(), "Real accepted receipt fixture missing; run company_feature_check.py --prepare flow first"
    receipt = json.loads(RECEIPT_PATH.read_text())
    enquiry_id = receipt["id"]

    # Anonymous access is denied, no send attempted.
    call(f"/api/demo/enquiries/{enquiry_id}", expected=401)

    # The owning visitor (ui_manager / company-demo account) can read it; pure GET, no resend.
    assert IDENTITIES_PATH.exists(), "Prepared company identities missing; run company_feature_check.py --prepare"
    identities = json.loads(IDENTITIES_PATH.read_text())
    owner_token = identities["ui_manager"]["token"]
    fetched = call(f"/api/demo/enquiries/{enquiry_id}", owner_token)
    assert fetched["id"] == enquiry_id
    assert fetched["notification_status"] == "accepted" and fetched["confirmation_status"] == "accepted"
    assert fetched["can_retry"] is False
    assert "no meeting has been booked" in fetched["message"].lower()
    assert "not confirmed" in fetched["message"].lower() or "unconfirmed" in fetched["message"].lower()

    # A different, unrelated authenticated user cannot read someone else's enquiry.
    other_token = identities["manager_b"]["token"]
    call(f"/api/demo/enquiries/{enquiry_id}", other_token, expected=404)
