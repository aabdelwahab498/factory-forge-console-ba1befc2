# Frontend ↔ Factory Backend Integration Fix Report

Scope: **frontend only**. No backend, generator, orchestration or schema code was created or modified.
Backend base URL comes from `VITE_FACTORY_API_URL` (set it to `http://localhost:8000`); the client appends `/api`.

## Files changed
| File | Change |
| --- | --- |
| `src/api/generation.ts` | Rewritten to the canonical `{ prompt, project_name, output_dir? }` request and a `normalizeDeliveryResult()` adapter for `ProjectDeliveryResult.to_dict()` JSON. |
| `src/types/factory.ts` | Added the `ProjectDeliveryResult` DTO. |
| `src/api/factory.ts` | Removed `/v1/factory/health`, `/v1/factory/stats`, `/v1/factory/activity`; health is now derived from `GET /api/v1/dashboard/summary`. |
| `src/api/capabilities.ts` | **Deleted** (`/v1/factory/capabilities` and `/v1/generation/classify` do not exist). |
| `src/hooks/use-factory.ts` | Removed `useActivity`, `useFactoryStats`, `useCapabilityCatalog`, `useClassifyRequirement`. |
| `src/routes/generation.tsx` | Rebuilt around prompt + optional project name (+ optional output dir); no capability catalog; renders the real delivery result. |
| `src/routes/index.tsx` | Removed the activity feed section (no backing endpoint). |
| `src/components/layout/AppShell.tsx` | Removed the activity dropdown. |
| `src/api/client.ts` | Parses FastAPI 422 `detail` arrays (`loc: msg`) into the surfaced error message. |
| `src/components/factory/States.tsx` | Dedicated 422 error state that shows the backend's own validation text. |

## Endpoints used (verified contract)
`GET /api/v1/dashboard/summary`, `GET /api/v1/projects`, `GET /api/v1/projects/{id}`, `POST /api/v1/projects`,
`POST /api/v1/projects/generate`, `POST /api/v1/projects/{id}/execute`, `GET /api/v1/executions`,
`GET /api/v1/executions/{id}`, `GET /api/v1/quality`, `GET /api/v1/security/logs`, `GET /api/v1/approvals`,
`GET /api/v1/tenant/finops`, `GET /api/v1/tenant/sla`.

## Endpoints removed (do not exist)
- `GET /api/v1/factory/health` → health derived from `dashboard/summary`
- `GET /api/v1/factory/activity` → activity UI removed (no fake feed)
- `GET /api/v1/factory/capabilities` → catalog UI removed; the Generation page states that
  "Factory capabilities are determined by the backend from the project prompt."
- `POST /api/v1/generation/classify` → removed

## Exact generation request
```json
POST /api/v1/projects/generate
{ "prompt": "<user requirement>", "project_name": "<user value or slug derived from the prompt>" }
```
`output_dir` is sent **only** when the operator types one under Advanced; otherwise the backend default applies.
No `projectType`, `technology`, `frontend`, `backend`, `database`, `ai`, `factories` or `quality_level` fields are sent.

## Generation response normalization
The HTTP body is plain JSON, never a model instance. `normalizeDeliveryResult()` is the single adapter:
`request_id`, `project_id`, `project_name`, `status`, `output_directory`, `written_files`, `artifacts`,
`specification`, `validation_results`, `security_results`, `packaging_status`, `errors`, `execution_id`
→ typed `ProjectDeliveryResult`. All UI reads go through the DTO, so `'dict' object has no attribute 'project_id'`
style access (touching `project_id` on a raw response wrapper) no longer exists anywhere in the frontend.

## Error handling
- unreachable / timeout → "Factory backend unavailable" + Retry
- 422 → "Factory rejected the request payload" with the backend's verbatim `detail` (FastAPI arrays flattened to `field: message`)
- other 4xx → backend message, 5xx → "Factory backend error"
- empty collections → honest empty states. Zero demo/mock data anywhere.

## Execution
Polling every 2s via `GET /api/v1/executions/{id}`; terminal set includes `COMPLETED`, `FAILED`, `CANCELLED`
(plus `passed`), so polling stops cleanly.

## Build / typecheck / lint
- `npm run build` → success
- typecheck (`tsgo --noEmit`) → 0 errors
- `eslint src` → 0 errors, 6 pre-existing shadcn `react-refresh` warnings

## Real backend test
The Factory backend at `http://localhost:8000` runs on the operator's machine and is **not reachable from this
build environment** (`curl` → connection refused), so the live generation run must be executed locally:
set `VITE_FACTORY_API_URL=http://localhost:8000`, open `/generation`, submit a requirement, and the Console will
POST the exact canonical payload above and render the returned `ProjectDeliveryResult`.

## Confirmation
No backend, Factory generator, orchestration or API schema file was added or modified by this change.
