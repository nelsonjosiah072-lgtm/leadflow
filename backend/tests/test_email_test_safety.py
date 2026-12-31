"""Proves legacy real-send checks cannot run accidentally; no network or emails."""
import asyncio

import pytest

from tests.email_test_safety import require_real_email_opt_in


def test_real_sends_are_disabled_by_default(monkeypatch):
    monkeypatch.delenv("LEADFLOW_ALLOW_REAL_EMAIL_TESTS", raising=False)
    with pytest.raises(RuntimeError, match="disabled"):
        require_real_email_opt_in()


def test_legacy_entry_points_fail_before_any_requests(monkeypatch):
    from tests import company_feature_check, live_feature_check, scheduling_feature_check
    monkeypatch.delenv("LEADFLOW_ALLOW_REAL_EMAIL_TESTS", raising=False)
    with pytest.raises(RuntimeError, match="disabled"):
        live_feature_check.run()
    with pytest.raises(RuntimeError, match="disabled"):
        asyncio.run(scheduling_feature_check.check_flow())
    with pytest.raises(RuntimeError, match="disabled"):
        asyncio.run(company_feature_check.run())
    with pytest.raises(RuntimeError, match="disabled"):
        asyncio.run(company_feature_check.process_fixture("unused", "unused"))
    with pytest.raises(RuntimeError, match="synthetic fixture"):
        asyncio.run(company_feature_check.run(no_send=True))