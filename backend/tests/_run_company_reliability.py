"""One-off reliability-phase runner for company_no_send_check with fresh identities.

Switches checks.FILE to /tmp/company-reliability-identities.json and restricts
ACCOUNTS to the four fresh reliability test accounts (no ui_* accounts, which
don't exist for this investigation). Never invokes a sender; cancels any
future job before writing a MOCKED acceptance marker, mirroring
company_no_send_check.py.

Usage:
  python _run_company_reliability.py --prepare   # provision/refresh tokens
  python _run_company_reliability.py             # run the no-send regression
"""
import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import company_feature_check as checks
import company_no_send_check as no_send

checks.FILE = Path("/tmp/company-reliability-identities.json")
checks.ACCOUNTS = {
    "manager_a": "leadflow-reliability-manager-a+clerk_test@example.com",
    "manager_b": "leadflow-reliability-manager-b+clerk_test@example.com",
    "agent_a": "leadflow-reliability-agent-a+clerk_test@example.com",
    "agent_b": "leadflow-reliability-agent-b+clerk_test@example.com",
}
no_send.checks.FILE = checks.FILE

if __name__ == "__main__":
    if "--prepare" in sys.argv:
        checks.prepare()
    else:
        checks.process_fixture = no_send.synthetic_acceptance
        asyncio.run(checks.run(no_send=True))
