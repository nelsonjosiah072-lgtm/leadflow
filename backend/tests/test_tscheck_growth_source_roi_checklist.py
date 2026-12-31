"""Lead Source ROI + Offer-to-Closing Checklist API regression.

Wraps the existing real-HTTP fixture script growth_feature_check.py (manager_a/b,
agent_a/b from /tmp/company-reliability-identities.json, prepared via
`python tests/_run_company_reliability.py --prepare`). Exercises, in one real
preview run:
  - manager-only source create/rename, company-scoped uniqueness (409),
    agent create/rename/read-ROI denial (403/401)
  - exact 11-step checklist titles, GET not creating a deal record
  - cross-company/cross-owner/anonymous deal access denial (404/401)
  - full checklist completion + commission -> $5,000 commission / $1,000 spend
    = 400% source ROI, private fields (email/name/notes/owner_id/tasks) absent
    from the ROI payload, company-scoped ROI isolation
  - stale-revision 409 on deal and spend writes, unknown/zero commission and
    zero-spend ROI semantics (explicit missing, never false zero)
  - manager pause/suspend immediately denies the agent (restored in finally)
  - unchanged lead stage/revision/notes/contact timestamps and no email job
    created by growth writes

No email is sent; no production/customer record is touched.
"""
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent))

IDENTITIES_FILE = Path("/tmp/company-reliability-identities.json")


@pytest.mark.skipif(
    not IDENTITIES_FILE.exists(),
    reason="reliability fixture identities missing; run `python tests/_run_company_reliability.py --prepare` first",
)
def test_growth_source_roi_and_checklist_regression():
    import growth_feature_check

    growth_feature_check.run()
