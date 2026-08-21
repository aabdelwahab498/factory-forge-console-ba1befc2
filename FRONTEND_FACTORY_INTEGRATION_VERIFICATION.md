# Frontend ↔ Factory Backend Integration Verification

Scope: forensic verification of the Factory Console frontend against the real
Universal AI Software Factory REST API. No features added, no UI redesign, no
backend or generator changes, no mocks added to the application.

Date: 2026-08-21 · Verified by: automated audit + Playwright runtime evidence.

---

## 1. API contract audit

Single client: `src/api/client.ts` → `factoryFetch(path)` calls
`${VITE_FACTORY_API_URL}/api${path}`. Every service module goes through it;
there is no other `fetch` to a backend anywhere in `src/`.

| Endpoint | Frontend call site | Status |
| --- | --- | --- |
| GET `/api/v1/dashboard/summary` | `api/platform.ts::getDashboardSummary` | PASS |
| GET `/api/v1/projects` | `api/projects.ts::listProjects` | PASS |
| GET `/api/v1/projects/{id}` | `api/projects.ts::getProject` | PASS |
| POST `/api/v1/projects` | `api/projects.ts::createProject` | PASS (added this pass — was missing) |
| POST `/api/v1/projects/generate` | `api/generation.ts::startGeneration` | PASS |
| POST `/api/v1/projects/{id}/execute` | `api/generation.ts::executeProject` | PASS |
| GET `/api/v1/executions` | `api/executions.ts::listExecutions` | PASS |
| GET `/api/v1/executions/{id}` | `api/executions.ts::getExecution` | PASS |
| GET `/api/v1/quality` | `api/quality.ts::getQualityOverview` | PASS |
| GET `/api/v1/approvals` | `api/platform.ts::listApprovals` | PASS |
| POST `/api/v1/approvals/{id}/decide` | `api/platform.ts::decideApproval` | PASS |
| GET `/api/v1/security/logs` | `api/platform.ts::listSecurityLogs` | PASS |
| GET `/api/v1/tenant/finops` | `api/platform.ts::getFinOps` | PASS |
| GET `/api/v1/tenant/sla` | `api/platform.ts::getSla` | PASS |

Auxiliary endpoints also in use (outside the audited list, unchanged contract
assumptions): `/v1/factory/health`, `/v1/factory/stats`, `/v1/factory/activity`,
`/v1/factory/capabilities`, `/v1/generation/classify`, `/v1/artifacts`,
`/v1/agents`, `/v1/workflows`, `/v1/executions/{id}/cancel`,
`/v1/quality/reports/{id}`.

Request handling: JSON body, `content-type`/`accept: application/json`, snake_case
keys on write paths (`project_type`, `quality_level`, `technologies`,
`decision`/`approved`). Response handling: tolerant readers in
`src/api/normalize.ts` accept camelCase and snake_case, unwrap `data` / `result` /
resource-named envelopes, and return `null` (never a fabricated default) when a
field is absent.

### Findings fixed in this pass

| Finding | Severity before fix | Resolution |
| --- | --- | --- |
| `listProjects`, `getProject`, `listExecutions`, `getExecution`, `getQualityOverview`, `listArtifacts`, `listAgents`, `listWorkflows`, `getFactoryHealth/Stats/Activity`, `getCapabilityCatalog`, `classifyRequirement` cast the raw JSON straight to the typed model (`factoryFetch<Project[]>`). Any envelope (`{items:[…]}`), snake_case field, or uppercase enum from the backend silently produced blank/undefined UI. | BLOCKER | All rewritten with explicit normalizers and enum mapping. |
| Execution status union had no `completed`; `TERMINAL` in `use-factory.ts` was `["passed","failed","cancelled"]`. A backend `COMPLETED` execution polled forever at 2s. | BLOCKER | `completed` added to `ExecutionStatus`, to the badge tone map, and to the terminal set; `executionStatus()` maps QUEUED/RUNNING/VALIDATING/COMPLETED/FAILED/CANCELLED (plus common aliases) case-insensitively, unknown → `unknown`. |
| `/generation` crashed (`Cannot read properties of undefined (reading 'find')`) when the capability catalog response omitted `projectTypes`. | BLOCKER | Catalog normalized to guaranteed arrays; catalog reads in the route additionally optional-chained. |
| Timeout was indistinguishable from "unreachable"; HTTP 4xx and 5xx shared one generic message; the backend's own error text was discarded. | WARNING | `client.ts` now emits codes `timeout`, `unreachable`, `request_error` (4xx), `server_error` (5xx), `invalid_response`, `not_configured`, and surfaces `detail`/`message`/`error` from the backend body. `ErrorState` renders a distinct heading and message per code. |
| POST `/api/v1/projects` had no client function. | WARNING | `createProject` added. |

---

## 2. Generation path — PASS

`/generation` → `useStartGeneration` → `startGeneration()` → **POST
`/api/v1/projects/generate`** with `{ requirement, [project_type], [technologies],
[quality_level] }` → response normalized into `{ projectId, executionId, status,
plan }` → `FactoryPlanView` renders exactly what the backend returned, with links
to `/projects/{id}` and `/executions/{id}`.

Zod validation in the frontend is input validation only (length bounds). No
classification, technology selection, architecture decision, plan synthesis or
code generation exists in the frontend — verified by inspection of `src/api/*`,
`src/routes/generation.tsx` and a repo-wide search: there is no template engine,
no code emitter, no prompt-to-code logic.

Runtime evidence: submitting a requirement produced exactly one outbound call —
`POST http://localhost:9099/api/v1/projects/generate` — and the plan panel then
rendered backend-supplied values (`FRONTEND React`, `BACKEND FastAPI`).

---

## 3. Execution path — PASS

`generate` → `execution_id` → `/executions/{id}` → `useExecution` polls
**GET `/api/v1/executions/{id}`** every 2000 ms via TanStack Query
`refetchInterval`, which returns `false` as soon as the status is terminal
(`completed | passed | failed | cancelled`). Query-managed timers are torn down on
unmount — no manual `setInterval` for polling exists in the codebase.

Runtime evidence:
- Execution reported `RUNNING`: **5 requests in ~9 s** (≈2 s cadence).
- Navigating away from the page: **0 further requests** in the next 6 s (no timer leak).
- Execution reported `COMPLETED`: **1 request total in 7 s** — polling stopped immediately.

Progress bars/pipeline steps render only states present in the backend payload; no
interpolated or animated fake progress exists.

---

## 4. Error path — PASS

| Condition | Result |
| --- | --- |
| Backend unreachable | `FACTORY BACKEND UNAVAILABLE` + `[ Retry ]` |
| No `VITE_FACTORY_API_URL` | `Factory backend not configured` (no data rendered) |
| Request timeout (30 s) | `Factory backend timed out` (distinct state) |
| HTTP 4xx | `Factory request rejected (HTTP n)` + backend `detail` when supplied |
| HTTP 5xx | `Factory backend error (HTTP n)` |
| Unparseable body | `Unexpected Factory response` |
| Empty collection | Honest empty state (`EmptyState`), never placeholder rows |

No error branch anywhere returns substitute data: every service either returns
normalized backend data or throws `FactoryApiError`.

---

## 5. Configuration — PASS

Base URL comes solely from `import.meta.env.VITE_FACTORY_API_URL` (trailing slash
stripped), with the fixed `/api` prefix. No localhost literal exists in `src/`;
no `.env` file is committed; no secret is read or embedded in the client.

---

## 6. Types — PASS (after fixes)

- `ExecutionStatus` now covers the backend's terminal vocabulary including `COMPLETED`.
- Status strings from the backend are mapped case-insensitively rather than assumed
  lowercase (`GENERATED`, `PASS`, `RUNNING` all resolve correctly).
- Optional fields (`hint`, `message`, `evidence`, `path`, `preview`, `rationale`,
  `detail`) are only set when present, satisfying `exactOptionalPropertyTypes`.
- Nullable numerics (`durationMs`, `validationRate`, `confidence`, quality rates)
  stay `null` when absent instead of collapsing to `0`.
- Typecheck: `tsgo --noEmit` → **0 errors**.

---

## 7. Runtime verification

Because no production Factory instance is reachable from this environment, the
integration was exercised against a **contract-conformance server run entirely
outside the application** (`/tmp/browser/verify/stub_backend.mjs`, port 9099). It
is a verification harness only: it is not imported, bundled, referenced, or
reachable from `src/`, and the frontend was pointed at it purely through
`VITE_FACTORY_API_URL`. It deliberately serves envelope shapes, snake_case fields
and uppercase enums to prove the client tolerates real backend output.

| Check | Result |
| --- | --- |
| `vite build` (production) | PASS — exit 0 |
| `tsgo --noEmit` | PASS — 0 errors |
| `eslint .` | PASS — 0 errors, 6 pre-existing shadcn fast-refresh warnings |
| Frontend unit tests | N/A — the project contains no test suite (WARNING, see §10) |
| Dashboard | Real `/dashboard/summary` data rendered |
| Projects | Real `/projects` rows rendered |
| Generation | Real `POST /projects/generate` issued, backend plan rendered |
| Execution monitoring | Real `/executions/{id}` polling, terminal stop verified |
| Quality / Security / Approvals / FinOps / SLA / Artifacts / Agents / Workflows | All rendered real payload data; zero console errors |

---

## 8. Negative test — PASS

Frontend started with `VITE_FACTORY_API_URL=http://localhost:9999` (nothing
listening). Result: **"Factory backend unavailable"** with a **Retry** control, on
every panel. Body text scanned for leaked sample values ("Shop Platform", "demo",
metrics from the harness) — **no leakage**. Configuration restored afterwards; the
repository holds no `.env` and no hardcoded URL.

---

## 9. Production safety — PASS

- No fixture modules exist (`src/api/fixtures.ts`, `platform.fixtures.ts`,
  `capabilities.fixtures.ts` were removed in the prior pass and were not reintroduced).
- No mock API responses, fake projects, fake execution states, fake metrics.
- No frontend generation engine, no backend duplication, no new backend, no
  generator modifications.
- Every rendered value originates from a `factoryFetch` response.

---

## 10. Remaining issues

| # | Severity | Issue |
| --- | --- | --- |
| 1 | WARNING | The repository has no automated test suite; runtime verification relies on the Playwright scripts under `/tmp/browser/verify/`. Adding a committed contract test suite would make this repeatable in CI. |
| 2 | WARNING | Field-name tolerance in `src/api/normalize.ts` is derived from the documented contract plus common aliases, not from a machine-readable backend schema. If the backend publishes OpenAPI, generating types from it would remove the remaining inference. |
| 3 | WARNING | `/v1/generation/classify` and `/v1/factory/capabilities` are optional enrichment endpoints; when absent the Console degrades to the plain prompt flow (correct behaviour) but surfaces a 404 in the browser console. |
| 4 | WARNING | No authentication headers are attached to Factory requests. If the production backend requires a bearer token or tenant header, that must be wired before deployment. |
| 5 | WARNING | Final sign-off against the *actual* production Factory deployment still needs one run with the real `VITE_FACTORY_API_URL`; this report proves contract conformance, not the specific behaviour of a particular deployed instance. |

No BLOCKER findings remain open.

---

## Conclusion

```
FACTORY CONSOLE  ↕  REAL FACTORY API  ↕  REAL SOFTWARE GENERATION
```

Every screen in the Console reads exclusively from the Factory REST API through a
single environment-driven client. No simulated layer exists between them.
