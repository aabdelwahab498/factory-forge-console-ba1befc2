import { factoryFetch } from "./client";
import { arrayOf, num, str, strList, time, unwrap, bool, list } from "./normalize";
import type {
  ApprovalRequest,
  ApprovalStatus,
  ComponentStatus,
  DashboardSummary,
  FinOpsSummary,
  SecurityLogEntry,
  SlaPolicy,
} from "@/types/factory";

const COMPONENT_STATUS: ComponentStatus[] = ["operational", "degraded", "down"];

export function componentStatus(value: string | null): ComponentStatus {
  const normalized = (value ?? "").toLowerCase();
  if (normalized === "healthy" || normalized === "ok" || normalized === "up") return "operational";
  if (normalized === "unhealthy" || normalized === "error" || normalized === "failed")
    return "down";
  return (COMPONENT_STATUS.find((s) => s === normalized) ?? "unknown") as ComponentStatus;
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const raw = unwrap(await factoryFetch<unknown>("/v1/dashboard/summary"), "summary");
  return {
    totalProjects: num(raw, "totalProjects", "projects", "projectCount"),
    agentRoles: num(raw, "agentRoles", "totalAgentRoles", "agents", "agentCount"),
    pendingApprovals: num(raw, "pendingApprovals", "pendingApprovalGates", "approvalsPending"),
    systemStatus: componentStatus(str(raw, "systemStatus", "status", "health")),
    averageQuality: num(raw, "averageQuality", "overallQualityAvg", "avgQuality", "qualityScore"),
    llmTokensUsed: num(raw, "llmTokensUsed", "llmTokenUsageTotal", "tokensUsed", "totalTokens"),
    llmCostUsd: num(
      raw,
      "llmCostUsd",
      "estimatedLlmCostUsd",
      "estimatedCost",
      "costUsd",
      "totalCost",
    ),
  };
}

function approvalStatus(value: string | null): ApprovalStatus {
  const normalized = (value ?? "").toLowerCase();
  if (normalized === "pending" || normalized === "awaiting") return "pending";
  if (normalized === "approved" || normalized === "accepted") return "approved";
  if (normalized === "rejected" || normalized === "denied") return "rejected";
  if (normalized === "expired") return "expired";
  return "unknown";
}

export async function listApprovals(): Promise<ApprovalRequest[]> {
  return arrayOf(await factoryFetch<unknown>("/v1/approvals"), "approvals").map((raw, i) => ({
    id: str(raw, "id", "approvalId", "gateId") ?? `approval_${i}`,
    title: str(raw, "title", "name", "action") ?? "Approval request",
    gate: str(raw, "gate", "gateType", "stage", "type") ?? "Governance gate",
    projectId: str(raw, "projectId", "project_id"),
    projectName: str(raw, "projectName", "project"),
    requestedAt: time(raw, "requestedAt", "createdAt", "timestamp") ?? "",
    status: approvalStatus(str(raw, "status", "state")),
    summary: str(raw, "summary", "description", "reason") ?? "",
    decidedBy: str(raw, "decidedBy", "approver"),
    decidedAt: time(raw, "decidedAt", "decisionAt"),
  }));
}

export async function decideApproval(
  id: string,
  approve: boolean,
  comment?: string,
): Promise<void> {
  await factoryFetch<unknown>(`/v1/approvals/${id}/decide`, {
    method: "POST",
    body: JSON.stringify({
      decision: approve ? "approve" : "reject",
      approved: approve,
      ...(comment ? { comment, feedback_notes: comment } : {}),
    }),
  });
}

const SEVERITIES = ["info", "low", "medium", "high", "critical"] as const;

export async function listSecurityLogs(): Promise<SecurityLogEntry[]> {
  return arrayOf(await factoryFetch<unknown>("/v1/security/logs"), "logs", "events").map(
    (raw, i) => {
      const outcome = str(raw, "status", "decision", "outcome");
      const decided = (outcome ?? "").toLowerCase();
      const severity =
        (str(raw, "severity", "level") ?? "").toLowerCase() ||
        (decided === "allowed" || decided === "ok"
          ? "info"
          : decided === "denied" || decided === "blocked"
            ? "high"
            : "");
      const resource = str(raw, "resource", "target");
      return {
        id: str(raw, "id", "eventId", "entryId") ?? `sec_${i}`,
        ts: time(raw, "ts", "timestamp", "createdAt") ?? "",
        severity: (SEVERITIES.find((s) => s === severity) ??
          "unknown") as SecurityLogEntry["severity"],
        category: str(raw, "category", "type", "kind", "action") ?? "event",
        actor: str(raw, "actor", "user", "source", "agentRole"),
        message:
          str(raw, "message", "description", "detail") ??
          [resource, outcome].filter(Boolean).join(" · "),
        projectId: str(raw, "projectId", "project_id"),
      };
    },
  );
}

export async function getFinOps(): Promise<FinOpsSummary> {
  const raw = unwrap(await factoryFetch<unknown>("/v1/tenant/finops"), "finops");
  return {
    tokensUsed: num(raw, "tokensUsed", "totalTokens", "tokens"),
    tokenBudget: num(raw, "tokenBudget", "tokenLimit", "budgetTokens"),
    costUsd: num(raw, "costUsd", "accumulatedCostUsd", "totalCost", "estimatedCost"),
    budgetUsd: num(raw, "budgetUsd", "monthlyBudgetUsd", "budget", "costLimit"),
    period: str(raw, "period", "billingPeriod", "month"),
    byModel: list(raw, "byModel", "models", "breakdown").map((m) => ({
      model: str(m, "model", "name") ?? "unknown",
      tokens: num(m, "tokens", "tokensUsed"),
      costUsd: num(m, "costUsd", "cost"),
    })),
  };
}

export async function getSla(): Promise<SlaPolicy> {
  const raw = unwrap(await factoryFetch<unknown>("/v1/tenant/sla"), "sla");
  // Measured figures the Factory reports without a matching target.
  const latency = num(raw, "avgLatencySeconds");
  const errorRate = num(raw, "errorRatePercent");
  const slaStatus = str(raw, "slaStatus");
  const measured: SlaPolicy["commitments"] = [
    ...(slaStatus
      ? [
          {
            id: "sla_status",
            name: "SLA status",
            target: "—",
            actual: slaStatus,
            met: slaStatus.toLowerCase() === "met",
          },
        ]
      : []),
    ...(latency != null
      ? [
          {
            id: "avg_latency",
            name: "Average latency",
            target: "—",
            actual: `${latency} s`,
            met: null,
          },
        ]
      : []),
    ...(errorRate != null
      ? [{ id: "error_rate", name: "Error rate", target: "—", actual: `${errorRate}%`, met: null }]
      : []),
  ];
  const commitments = list(raw, "commitments", "objectives", "targets");
  return {
    tier: str(raw, "tier", "plan", "level"),
    uptimeTargetPct: num(raw, "uptimeTargetPct", "uptimeTarget"),
    uptimeActualPct: num(raw, "uptimeActualPct", "uptimePercent", "uptime", "uptimeActual"),
    supportWindow: str(raw, "supportWindow", "support"),
    responseTimeTarget: str(raw, "responseTimeTarget", "responseTime"),
    generationTimeTargetMinutes: num(raw, "generationTimeTargetMinutes", "generationTarget"),
    commitments: (commitments.length ? commitments : [])
      .map((c, i) => ({
        id: str(c, "id", "key") ?? `commitment_${i}`,
        name: str(c, "name", "title") ?? "Commitment",
        target: str(c, "target", "objective") ?? "—",
        actual: str(c, "actual", "current"),
        met: bool(c, "met", "satisfied"),
      }))
      .concat(commitments.length ? [] : measured),
  };
}

/** Used by the Console only to echo which factories the backend selected. */
export const readFactories = strList;
