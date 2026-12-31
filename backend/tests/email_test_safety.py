"""Test tooling only. Real sends require separate approval and explicit opt-in."""
import os


def real_email_tests_enabled():
    return os.environ.get("LEADFLOW_ALLOW_REAL_EMAIL_TESTS") == "1"


def require_real_email_opt_in():
    if not real_email_tests_enabled():
        raise RuntimeError("Real-email tests are disabled. Use no-send checks; actual sends require separate approval and explicit opt-in.")
    if not os.environ.get("CLERK_SECRET_KEY", "").startswith("sk_test_"):
        raise RuntimeError("Real-email test tooling is preview-only.")