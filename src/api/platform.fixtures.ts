/**
 * DEVELOPMENT FIXTURES — NOT REAL FACTORY DATA.
 * Only served while `VITE_FACTORY_API_URL` is unset; every screen using these
 * is labelled DEMO DATA in the UI.
 */
import type {
  ApprovalRequest,
  DashboardSummary,
  FinOpsSummary,
  SecurityLogEntry,
  SlaPolicy,
} from "@/types/factory";

const now = Date.now();
const ago = (min: number) => new Date(now - min * 60_000).toISOString();

export const demoDashboardSummary: DashboardSummary = {
  totalProjects: 12,
  agentRoles: 9,
  pendingApprovals: 2,
  systemStatus: "operational",
  averageQuality: 96.2,
  llmTokensUsed: 4_812_400,
  llmCostUsd: 38.42,
};

export const demoApprovals: ApprovalRequest[] = [
  {
    id: "apr_1042",
    title: "Release generated e-commerce platform",
    gate: "Delivery Gate",
    projectId: "prj_ecom",
    projectName: "E-Commerce Platform",
    requestedAt: ago(24),
    status: "pending",
    summary: "Quality Gate passed at 98%. Delivery requires human sign-off before packaging.",
  },
  {
    id: "apr_1041",
    title: "Approve external payment dependency",
    gate: "Security Gate",
    projectId: "prj_ecom",
    projectName: "E-Commerce Platform",
    requestedAt: ago(96),
    status: "pending",
    summary: "Backend Factory requested an outbound payment SDK dependency.",
  },
  {
    id: "apr_1038",
    title: "Approve database schema migration",
    gate: "Architecture Gate",
    projectId: "prj_logi",
    projectName: "Logistics API",
    requestedAt: ago(1440),
    status: "approved",
    summary: "Schema change accepted by the Architecture Factory.",
    decidedBy: "factory.operator",
    decidedAt: ago(1400),
  },
];

export const demoSecurityLogs: SecurityLogEntry[] = [
  {
    id: "sec_9001",
    ts: ago(12),
    severity: "medium",
    category: "dependency",
    actor: "security-engine",
    message: "Outbound dependency review triggered for generated backend project.",
    projectId: "prj_ecom",
  },
  {
    id: "sec_9000",
    ts: ago(58),
    severity: "info",
    category: "audit",
    actor: "factory.operator",
    message: "Generation request submitted from the Factory Console.",
    projectId: "prj_ecom",
  },
  {
    id: "sec_8999",
    ts: ago(240),
    severity: "high",
    category: "secret-scan",
    actor: "security-engine",
    message: "Secret pattern detected in a generated configuration file and blocked.",
    projectId: "prj_logi",
  },
  {
    id: "sec_8998",
    ts: ago(600),
    severity: "low",
    category: "policy",
    actor: "governance",
    message: "Quality policy updated to require security gate before delivery.",
    projectId: null,
  },
];

export const demoFinOps: FinOpsSummary = {
  tokensUsed: 4_812_400,
  tokenBudget: 10_000_000,
  costUsd: 38.42,
  budgetUsd: 120,
  period: "Current billing period",
  byModel: [
    { model: "reasoning-large", tokens: 2_940_000, costUsd: 27.1 },
    { model: "codegen-standard", tokens: 1_512_400, costUsd: 9.6 },
    { model: "embedding-small", tokens: 360_000, costUsd: 1.72 },
  ],
};

export const demoSla: SlaPolicy = {
  tier: "Enterprise",
  uptimeTargetPct: 99.9,
  uptimeActualPct: 99.97,
  supportWindow: "24/7",
  responseTimeTarget: "15 minutes (P1)",
  generationTimeTargetMinutes: 30,
  commitments: [
    { id: "uptime", name: "Control plane uptime", target: "99.9%", actual: "99.97%", met: true },
    { id: "p1", name: "P1 response time", target: "15 min", actual: "9 min", met: true },
    { id: "gen", name: "Generation completion", target: "30 min", actual: "34 min", met: false },
    { id: "quality", name: "Quality gate coverage", target: "100%", actual: "100%", met: true },
  ],
};
