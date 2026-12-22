import { factoryFetch } from "./client";
import { arrayOf, asRecord, list, num, str, strList, time, unwrap, type Raw } from "./normalize";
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
    projectName:
      str(raw, "projectName", "project", "name") ??
      str(asRecord(raw["input_payload"] ?? raw["inputPayload"]), "project", "projectName") ??
      "—",
    workflow: str(raw, "workflow", "pipeline", "workflowName", "station", "agentName") ?? "—",
    status: executionStatus(str(raw, "status", "state")),
    startedAt: time(raw, "startedAt", "createdAt", "started") ?? "",
    durationMs: num(raw, "durationMs", "duration_ms", "elapsedMs") ?? seconds(raw),
    quality: gate(str(raw, "quality", "qualityStatus", "gate")),
  };
}

/** The Factory reports station latency in seconds. */
function seconds(raw: Raw): number | null {
  const value = num(raw, "latencySeconds", "durationSeconds");
  return value == null ? null : Math.round(value * 1000);
}

/** Logs arrive either as structured entries or as plain text lines. */
function readLogs(raw: Raw): LogEntry[] {
  const value = raw["logs"] ?? raw["events"];
  if (!Array.isArray(value)) return [];
  const source = str(raw, "station", "agentName") ?? "factory";
  const ts = time(raw, "completedAt", "startedAt", "createdAt") ?? "";
  return value.map((entry) =>
    typeof entry === "string"
      ? { ts, level: "info" as const, source, message: entry }
      : toLog(asRecord(entry)),
  );
}

function toLog(raw: Raw): LogEntry {
  const level = (str(raw, "level", "severity") ?? "info").toLowerCase();
  return {
    ts: time(raw, "ts", "timestamp", "time") ?? "",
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
    startedAt: time(raw, "startedAt", "started_at"),
    durationMs: num(raw, "durationMs", "duration_ms"),
    ...(str(raw, "message", "detail") ? { message: str(raw, "message", "detail") as string } : {}),
  };
}

export async function listExecutions(): Promise<Execution[]> {
  return arrayOf(await factoryFetch<unknown>("/v1/executions"), "executions").map(toExecution);
}

export async function getExecution(id: string): Promise<ExecutionDetail> {
  const raw = unwrap(await factoryFetch<unknown>(`/v1/executions/${id}`), "execution");
  const steps = list(raw, "pipeline", "steps", "stages").map(toStep);
  const station = str(raw, "station");
  return {
    ...toExecution(raw),
    id: str(raw, "id", "executionId", "runId") ?? id,
    // A run of one station is reported flat; show it as that single step.
    pipeline:
      steps.length || !station
        ? steps
        : [
            {
              id: station,
              name: station,
              state: stepState(str(raw, "status", "state")),
              startedAt: time(raw, "startedAt", "createdAt"),
              durationMs: seconds(raw),
            },
          ],
    logs: readLogs(raw),
    artifactIds: strList(raw, "artifactIds", "artifacts"),
    qualityReportId: str(raw, "qualityReportId", "quality_report_id", "projectId"),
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
