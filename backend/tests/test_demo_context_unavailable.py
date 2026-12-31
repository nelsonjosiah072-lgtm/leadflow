"""Isolated identity-service faults. No provider, database, or email requests."""
from unittest.mock import patch

import httpx
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from routers import demo_enquiries


def app():
    application = FastAPI()
    application.include_router(demo_enquiries.router, prefix="/api")
    return application


@pytest.mark.parametrize("failure", [httpx.ReadTimeout, httpx.ConnectError])
def test_demo_context_identity_unavailable_fails_closed(failure):
    class UnavailableIdentity:
        def __init__(self, **kwargs): pass
        async def __aenter__(self): return self
        async def __aexit__(self, *args): pass
        async def get(self, *args, **kwargs):
            raise failure("Simulated failure; no upstream request")

    with patch.object(demo_enquiries, "require_user", return_value={"user_id": "isolated-unit-user"}), \
            patch("lib.company_access.httpx.AsyncClient", UnavailableIdentity):
        with TestClient(app(), raise_server_exceptions=False) as client:
            response = client.get("/api/demo/context")
            assert response.status_code == 503
            assert response.json() == {"detail": "Could not verify your account. Please try again."}


@pytest.mark.parametrize("verified, expected_status", [(True, 200), (False, 403)])
def test_demo_context_keeps_verified_email_requirement(verified, expected_status):
    class IdentityResponse:
        def __init__(self, **kwargs): pass
        async def __aenter__(self): return self
        async def __aexit__(self, *args): pass
        async def get(self, *args, **kwargs):
            return httpx.Response(200, json={
                "primary_email_address_id": "unit-email",
                "email_addresses": [{"id": "unit-email", "email_address": "unit@example.com",
                                     "verification": {"status": "verified" if verified else "unverified"}}],
            })

    with patch.object(demo_enquiries, "require_user", return_value={"user_id": "isolated-unit-user"}), \
            patch("lib.company_access.httpx.AsyncClient", IdentityResponse):
        with TestClient(app(), raise_server_exceptions=False) as client:
            response = client.get("/api/demo/context")
            assert response.status_code == expected_status
            if verified:
                assert response.json()["authenticated"] is True
                assert response.json()["email"] == "unit@example.com"
            else:
                assert "detail" in response.json()


def test_anonymous_demo_context_does_not_query_identity_provider():
    with patch("lib.company_access.httpx.AsyncClient") as upstream:
        with TestClient(app()) as client:
            response = client.get("/api/demo/context")
            assert response.status_code == 200
            assert response.json()["authenticated"] is False
            upstream.assert_not_called()