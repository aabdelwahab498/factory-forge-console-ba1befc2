import { IS_LIVE, factoryFetch } from "./client";
import { arrayOf, num, str, strList, unwrap, bool, list } from "./normalize";
import {
  demoApprovals,
  demoDashboardSummary,
  demoFinOps,
  demoSecurityLogs,
  demoSla,
} from "./platform.fixtures";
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

function componentStatus(value: string | null): ComponentStatus {
  const normalized = (value ?? "").toLowerCase();
  if (normalized === "healthy" || normalized === "ok" || normalized === "up") return "operational";
  return (COMPONENT_STATUS.find((s) => s === normalized) ?? "unknown") as ComponentStatus;
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  if (!IS_LIVE) return demoDashboardSummary;
  const raw = unwrap(await factoryFetch<unknown>("/v1/dashboard/summary"), "summary");
  return {
    totalProjects: num(raw, "totalProjects", "projects", "projectCount"),
    agentRoles: num(raw, "agentRoles", "agents", "agentCount"),
    pendingApprovals: num(raw, "pendingApprovals", "approvalsPending"),
    systemStatus: componentStatus(str(raw, "systemStatus", "status", "health")),
    averageQuality: num(raw, "averageQuality", "avgQuality", "qualityScore"),
    llmTokensUsed: num(raw, "llmTokensUsed", "tokensUsed", "totalTokens"),
    llmCostUsd: num(raw, "llmCostUsd", "estimatedCost", "costUsd", "totalCost"),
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
  if (!IS_LIVE) return demoApprovals;
  return arrayOf(await factoryFetch<unknown>("/v1/approvals"), "approvals").map((raw, i) => ({
    id: str(raw, "id", "approvalId") ?? `approval_${i}`,
    title: str(raw, "title", "name", "action") ?? "Approval request",
    gate: str(raw, "gate", "stage", "type") ?? "Governance gate",
    projectId: str(raw, "projectId", "project_id"),
    projectName: str(raw, "projectName", "project"),
    requestedAt: str(raw, "requestedAt", "createdAt", "timestamp") ?? new Date().toISOString(),
    status: approvalStatus(str(raw, "status", "state")),
    summary: str(raw, "summary", "description", "reason") ?? "",
    decidedBy: str(raw, "decidedBy", "approver"),
    decidedAt: str(raw, "decidedAt", "decisionAt"),
  }));
}

export async function decideApproval(id: string, approve: boolean, comment?: string): Promise<void> {
  if (!IS_LIVE) throw new Error("The Factory Control Plane is not configured.");
  await factoryFetch<unknown>(`/v1/approvals/${id}/decide`, {
    method: "POST",
    body: JSON.stringify({
      decision: approve ? "approve" : "reject",
      approved: approve,
      ...(comment ? { comment } : {}),
    }),
  });
}

const SEVERITIES = ["info", "low", "medium", "high", "critical"] as const;

export async function listSecurityLogs(): Promise<SecurityLogEntry[]> {
  if (!IS_LIVE) return demoSecurityLogs;
  return arrayOf(await factoryFetch<unknown>("/v1/security/logs"), "logs", "events").map(
    (raw, i) => {
      const severity = (str(raw, "severity", "level") ?? "").toLowerCase();
      return {
        id: str(raw, "id", "eventId") ?? `sec_${i}`,
        ts: str(raw, "ts", "timestamp", "createdAt") ?? new Date().toISOString(),
        severity: (SEVERITIES.find((s) => s === severity) ?? "unknown") as SecurityLogEntry["severity"],
        category: str(raw, "category", "type", "kind") ?? "event",
        actor: str(raw, "actor", "user", "source"),
        message: str(raw, "message", "description", "detail") ?? "",
        projectId: str(raw, "projectId", "project_id"),
      };
    },
  );
}

export async function getFinOps(): Promise<FinOpsSummary> {
  if (!IS_LIVE) return demoFinOps;
  const raw = unwrap(await factoryFetch<unknown>("/v1/tenant/finops"), "finops");
  return {
    tokensUsed: num(raw, "tokensUsed", "totalTokens", "tokens"),
    tokenBudget: num(raw, "tokenBudget", "tokenLimit", "budgetTokens"),
    costUsd: num(raw, "costUsd", "totalCost", "estimatedCost"),
    budgetUsd: num(raw, "budgetUsd", "budget", "costLimit"),
    period: str(raw, "period", "billingPeriod", "month"),
    byModel: list(raw, "byModel", "models", "breakdown").map((m) => ({
      model: str(m, "model", "name") ?? "unknown",
      tokens: num(m, "tokens", "tokensUsed"),
      costUsd: num(m, "costUsd", "cost"),
    })),
  };
}

export async function getSla(): Promise<SlaPolicy> {
  if (!IS_LIVE) return demoSla;
  const raw = unwrap(await factoryFetch<unknown>("/v1/tenant/sla"), "sla");
  return {
    tier: str(raw, "tier", "plan", "level"),
    uptimeTargetPct: num(raw, "uptimeTargetPct", "uptimeTarget"),
    uptimeActualPct: num(raw, "uptimeActualPct", "uptime", "uptimeActual"),
    supportWindow: str(raw, "supportWindow", "support"),
    responseTimeTarget: str(raw, "responseTimeTarget", "responseTime"),
    generationTimeTargetMinutes: num(raw, "generationTimeTargetMinutes", "generationTarget"),
    commitments: list(raw, "commitments", "objectives", "targets").map((c, i) => ({
      id: str(c, "id", "key") ?? `commitment_${i}`,
      name: str(c, "name", "title") ?? "Commitment",
      target: str(c, "target", "objective") ?? "—",
      actual: str(c, "actual", "current"),
      met: bool(c, "met", "satisfied"),
    })),
  };
}

/** Used by the Console only to echo which factories the backend selected. */
export const readFactories = strList;
