import { factoryFetch } from "./client";
import { arrayOf, list, num, str, strList, unwrap, type Raw } from "./normalize";
import type {
  Execution,
  ExecutionDetail,
  ExecutionStatus,
  GateStatus,
  LogEntry,
  PipelineStep,
  PipelineStepState,
} from "@/types/factory";

/**
 * Maps the execution status reported by the Factory backend
 * (QUEUED | RUNNING | COMPLETED | FAILED | CANCELLED, plus validation states)
 * onto the Console's typed union. Unknown values stay "unknown" — never faked.
 */
export function executionStatus(value: string | null): ExecutionStatus {
  const v = (value ?? "").toLowerCase().trim();
  switch (v) {
    case "queued":
    case "pending":
    case "scheduled":
      return "queued";
    case "running":
    case "in_progress":
    case "executing":
      return "running";
    case "validating":
    case "validation":
      return "validating";
    case "completed":
    case "complete":
    case "succeeded":
    case "success":
      return "completed";
    case "passed":
      return "passed";
    case "failed":
    case "error":
      return "failed";
    case "cancelled":
    case "canceled":
    case "aborted":
      return "cancelled";
    default:
      return "unknown";
  }
}

function gate(value: string | null): GateStatus {
  const v = (value ?? "").toLowerCase();
  if (v === "pass" || v === "passed" || v === "ok") return "pass";
  if (v === "fail" || v === "failed") return "fail";
  if (v === "warning" || v === "warn") return "warning";
  return "not_available";
}

function stepState(value: string | null): PipelineStepState {
  const v = (value ?? "").toLowerCase();
  if (v === "running" || v === "in_progress") return "running";
  if (v === "completed" || v === "complete" || v === "passed" || v === "success")
    return "completed";
  if (v === "warning" || v === "warn") return "warning";
  if (v === "failed" || v === "error") return "failed";
  if (v === "skipped") return "skipped";
  return "pending";
}

function toExecution(raw: Raw, index = 0): Execution {
  return {
    id: str(raw, "id", "executionId", "runId") ?? `execution_${index}`,
    projectId: str(raw, "projectId", "project_id") ?? "",
    projectName: str(raw, "projectName", "project", "name") ?? "—",
    workflow: str(raw, "workflow", "pipeline", "workflowName") ?? "—",
    status: executionStatus(str(raw, "status", "state")),
    startedAt: str(raw, "startedAt", "createdAt", "started") ?? "",
    durationMs: num(raw, "durationMs", "duration_ms", "elapsedMs"),
    quality: gate(str(raw, "quality", "qualityStatus", "gate")),
  };
}

function toLog(raw: Raw): LogEntry {
  const level = (str(raw, "level", "severity") ?? "info").toLowerCase();
  return {
    ts: str(raw, "ts", "timestamp", "time") ?? "",
    level: (["debug", "info", "warn", "error"].includes(level)
      ? level
      : "info") as LogEntry["level"],
    source: str(raw, "source", "agent", "stage") ?? "factory",
    message: str(raw, "message", "text", "line") ?? "",
  };
}

function toStep(raw: Raw, index: number): PipelineStep {
  return {
    id: str(raw, "id", "key", "stage") ?? `step_${index}`,
    name: str(raw, "name", "title", "stage") ?? `Step ${index + 1}`,
    state: stepState(str(raw, "state", "status")),
    startedAt: str(raw, "startedAt", "started_at"),
    durationMs: num(raw, "durationMs", "duration_ms"),
    ...(str(raw, "message", "detail") ? { message: str(raw, "message", "detail") as string } : {}),
  };
}

export async function listExecutions(): Promise<Execution[]> {
  return arrayOf(await factoryFetch<unknown>("/v1/executions"), "executions").map(toExecution);
}

export async function getExecution(id: string): Promise<ExecutionDetail> {
  const raw = unwrap(await factoryFetch<unknown>(`/v1/executions/${id}`), "execution");
  return {
    ...toExecution(raw),
    id: str(raw, "id", "executionId", "runId") ?? id,
    pipeline: list(raw, "pipeline", "steps", "stages").map(toStep),
    logs: list(raw, "logs", "events").map(toLog),
    artifactIds: strList(raw, "artifactIds", "artifacts"),
    qualityReportId: str(raw, "qualityReportId", "quality_report_id"),
    errors: list(raw, "errors", "failures").map((e) => ({
      code: str(e, "code", "type") ?? "error",
      stage: str(e, "stage", "step") ?? "—",
      message: str(e, "message", "detail") ?? "",
      ...(str(e, "hint", "remediation") ? { hint: str(e, "hint", "remediation") as string } : {}),
    })),
  };
}

export async function cancelExecution(id: string): Promise<void> {
  await factoryFetch<unknown>(`/v1/executions/${id}/cancel`, { method: "POST" });
}
