# LeadFlow Vercel repair — deployment and verification record

## Confirmed causes
1. The standalone Vercel Python builder runs `/usr/local/bin/uv` 0.13.9, but the backend manifest requires >=0.14.0,<0.15. The requirement checks a version; it does not upgrade the builder. Its project had no custom install command.
2. The Vercel frontend had no API rewrite: `/api/clerk/config`, `/api/demo/context` and `/api/live/workspace` returned Vercel 404s.
3. The standalone Vercel backend had no project environment variables. Copying preview settings would be wrong: preview MongoDB is local-only and its Clerk instance is development-mode, whereas the existing live backend uses different live-mode keys.
4. The existing live Clerk proxy accepts its own origin but rejects the Vercel origin with `origin_invalid`. That security check was not weakened or bypassed.

## User-approved operating arrangement
The user chose **Keep current live backend**, then **Use existing workspace domain**. Public pages remain at `https://leadflow-frontend-rust.vercel.app/`. Private workspace, sign-in, registration and demo enquiries navigate to the same paths on `https://leadflow-193.emergent.host/`, keeping existing accounts, database and permissions.

Both direct navigation and client-side SPA navigation are handled. `/api/*` is forwarded to the existing backend for the public experience and protected API responses. The frontend's only new Vercel variable is public routing configuration, `VITE_WORKSPACE_ORIGIN`; no production credentials were copied or replaced.

This does **not** claim that the standalone Vercel backend is configured, deployed or healthy. Its missing production configuration remains unresolved and it is not used by the approved working arrangement.

## Backend build performed (not merely resolution)
- Tool: **uv 0.14.0**; isolated **CPython 3.12.16** environment at `/tmp/leadflow-vercel-build`.
- Ran the pinned bootstrap and real locked dependency installation: **129 packages installed**, with `uv pip check` passing.
- Preserved all dependency declarations and the lock, including `emergentintegrations==0.2.2` and the exact requested LiteLLM 1.80.0 wheel.
- Imported the ASGI app and compiled server/auth/lib/models/routers under the installed environment.
- Actual preview MongoDB ping succeeded under that environment. Real signed preview JWT sessions loaded their own workspace; manager projections and cross-company/owner denials passed. No fake authentication or application permission changes.
- The standalone Vercel custom install command installs uv before its default resolution branch and replaces the ephemeral build-image path retained by later runtime-package injection. Its local isolated installation was tested; that build-image path replacement has not been exercised in a separate Vercel backend release because the user selected the existing live backend.

## Publication
Frontend production deployment: `dpl_FpCgsaGhGvwVXEHwsTdxNbxbJLM5`, reported **READY** by Vercel. Public alias: `https://leadflow-frontend-rust.vercel.app/`.

Main-loop live observations after publication:
- `/api/clerk/config`: 200, enabled real configuration.
- `/api/demo/context`: 200, accurately signed out in an anonymous request.
- `/api/live/workspace`: 401 without authentication, rather than the former 404.
- `/workspace`, `/sign-up`, `/demo`: temporary redirects to the approved live domain; query intent preserved.
- Existing live backend's `/api/status` query returned 200 from its database-backed status collection. No contents were logged or modified.

No production account credentials were supplied. Full authenticated production login/registration/logout and a production tenant-data session cannot be claimed from public-page checks. Independent testing has completed below; preview authentication evidence remains separate from production evidence.

## Exact changed files for this repair
1. `frontend/vercel.json` — API forwarding, approved private-domain redirects and SPA fallback.
2. `frontend/src/components/auth/LiveAuth.tsx` — optional configured cross-domain handoff before Clerk mounts; normal preview/local Clerk implementation retained.
3. `backend/vercel.json` — custom pre-resolution install command.
4. `backend/.python-version` — selects supported Python 3.12 within the existing >=3.11 requirement.
5. `backend/scripts/vercel-install.sh` — pinned uv bootstrap and real locked installation in an activated build environment.
6. `backend/tests/test_vercel_routing_config.py` — no-send configuration regression tests.
7. `tools/deploy_vercel_frontend.py` — authorized existing-project frontend upload/deploy helper; excludes environment files, credentials, backend files and tests.
8. `memory/SPEC.md` — living scope/evidence record.
9. `memory/VERCEL_REPAIR.md` — this report.
10. `backend/tests/test_tscheck_vercel_live_connectivity.py` — independent read-only live routing/API/database checks.
11. `backend/tests/test_tscheck_isolated_env_company_authz.py` — independent installed-runtime/auth/company-isolation checks.

Generated verification artifact: `test_reports/iteration_13.json`. No `pyproject.toml`, `uv.lock` or dependency declarations were changed in this repair.

Vercel settings changed: frontend public routing variable only. Frontend source/config was deployed through the Vercel API. Linked Git repository contents were not pushed by this repair; these prepared files must be included before a future Git-triggered build can retain the same source configuration. The deployment helper does not commit or rewrite a user's repository.

## Verification status and limits
Main-loop configuration tests: 5 passed; frontend typecheck passed; production frontend build passed; real preview public-to-private navigation passed. An initial browser wait referenced a nonexistent test selector; the exact journey passed after correcting that check, without an application change.

Independent report `test_reports/iteration_13.json` reports 15 passing checks, no application bugs and `retest_needed=false`. Verified live public-to-private SPA navigation and direct redirects, mobile deep link, Book a Demo intent, genuine live sign-in/sign-up form reachability, eight read-only live API/connectivity assertions, five installed-runtime/authorization assertions, configuration tests, genuine preview password + new-device-code sign-in, and sign-out/session isolation.

Full registration completion was not established: the tester verified the genuine provider form without bypassing CAPTCHA/bot protection. Full authenticated production account/session/tenant testing remains unverified without an authorized production account. Do not describe those as completed tests. An unrelated historical preview responsiveness check hit a test-harness 429/consumed-ticket condition; it was not used as evidence for this repair's independently passed live mobile navigation.

Evidence clarification: report 13 refers to an earlier real sync in iteration 12, but iteration 12 was a dry-run. The actual 129-package installation was performed during **this repair**, using the pinned bootstrap; report 13 then exercised that installed Python3.12 environment. This distinction does not change the observed successful installation/import/database/authorization results.

No emails, auth-origin spoofing, customer-data migration/reset or production permission changes were performed in this repair. Public sample data remains illustrative/**MOCKED**; private authentication and data are real. The approved live access path is restored and independently checked; the separate Vercel backend deployment and full production account verification are not claimed complete.