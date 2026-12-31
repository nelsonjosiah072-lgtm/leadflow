# LeadFlow backend dependency resolution

## Scope
Dependency declarations and a complete initial lock only. No application logic, frontend, identity/authorization, accounts, database, scheduler or email behavior changes. No installation into the running environment, service restart, email send/replay or deployment is part of this repair.

## Required versions and sources
- Resolver used: **uv 0.14.0**, with the existing **CPython 3.11.18** interpreter.
- New project metadata supports Python **>=3.11**, matching the current runtime; this does not assert the unspecified Vercel project's Python configuration.
- `emergentintegrations==0.2.2` remains on `https://d33sy5i8bnduwe.cloudfront.net/simple/`.
- Direct dependency added exactly: `litellm @ https://customer-assets.emergentagent.com/internal-asset/library/litellm-1.80.0-py3-none-any.whl`.
- Both required wheels returned HTTP 200; their metadata confirms versions 0.2.2 and 1.80.0. Emergent's metadata references that same LiteLLM URL and requires `openai==1.99.9`, which is retained in the resolved graph.
- uv is restricted to its tested 0.14.x series in project metadata. The custom index is explicit and assigned only to `emergentintegrations`; ordinary packages resolve from PyPI. No unsafe cross-index strategy is enabled.

## Version adjustments
**None to existing dependency constraints.** All 32 original declarations remain unchanged; the requested LiteLLM declaration brings the direct set to 33. No package removal, blanket upgrade command, or provider substitution was used. The lock's root has 34 entries because NumPy is represented by two Python-conditional versions; that is not an additional declared dependency.

There was no previous `pyproject.toml` or `uv.lock`. This first lock selects compatible versions within the existing ranges; it does not claim to preserve an unavailable old transitive lock, nor does it upgrade packages installed in the running preview.

## Complete graph
uv successfully resolved the entire backend set: **134 lock records**, including the virtual project and Python-conditional version alternatives, representing **131 distinct third-party distributions**. This is not merely a two-package lock. Existing runtime, data-processing and development/test dependencies are all included.

Key unchanged pins: FastAPI 0.141.1, Uvicorn 0.52.1, PyMongo 4.18.3, Motor 3.7.1, bcrypt 4.0.1 and Emergent integrations 0.2.2. LiteLLM is locked to the requested wheel, including its content hash.

## Files changed by this repair
1. `backend/requirements.txt` — adds the exact direct LiteLLM wheel requirement; existing index and constraints retained.
2. `backend/pyproject.toml` — new minimal virtual application manifest containing all backend dependencies and explicit index/tool configuration.
3. `backend/uv.lock` — complete uv-generated dependency graph and distribution metadata.
4. `backend/tests/test_dependency_manifest.py` — static coverage of declaration parity, all direct dependencies/constraints, graph references, and exact special sources. No application/provider calls.
5. `backend/DEPENDENCY_RESOLUTION.md` — this report.
6. `memory/SPEC.md` — records the approved scope and results.

Pre-existing working-tree changes are not part of this repair. The independently generated verification artifact is `test_reports/iteration_12.json`; it is separate from the six files above.

## Reproduce without installing or publishing
With uv 0.14.0, from `backend/`:

```sh
uv lock --check
uv sync --locked --dry-run
python -m pytest -q tests/test_dependency_manifest.py
```

`uv sync --locked` without `--dry-run` would install dependencies; it was not run as part of this repair. A later authorized build should use the project and its lock together, with a compatible uv version. A requirements-only installer does not consume `uv.lock`.

## Verification and remaining limits
Full resolution, `uv lock --check`, and an isolated `uv sync --locked --dry-run --python-platform x86_64-unknown-linux-gnu` have succeeded. The Linux plan selects 129 packages. Lock contents stayed unchanged and no environment was created or packages installed. An initial static-test count confused conditional root entries with distinct declarations; corrected to 33 declarations (32 existing plus the required wheel), then all three static tests passed.

Independent verification in `test_reports/iteration_12.json`: **4 criteria passed, 0 failed, no bugs, no further retest required**. The tester independently repeated the full lock check, three static tests and isolated Linux dry-run, and confirmed unchanged lock contents and untouched runtime. **No dependency-resolution blocker remains for the declared set.** No extra version-constraint adjustment was required.

No Vercel project/destination was supplied. This is **not a completed Vercel build, deployment or application-runtime test under the newly locked environment**. Runtime/provider compatibility beyond dependency metadata, the original live 404 and authenticated enquiry-loading issues remain separate. No claim is made that this dependency repair fixes those journeys.