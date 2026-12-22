import { afterEach, describe, expect, it, vi } from "vitest";
import { time } from "./normalize";

vi.mock("./client", async (original) => ({
  ...(await original<typeof import("./client")>()),
  factoryFetch: vi.fn(),
}));

import { factoryFetch } from "./client";
import { getDashboardSummary } from "./platform";
import { getExecution } from "./executions";

afterEach(() => vi.clearAllMocks());

describe("live Factory payloads", () => {
  it("reads epoch-second timestamps as ISO dates", () => {
    expect(time({ created_at: 1797861996.3657424 }, "createdAt")).toBe("2026-12-21T14:06:36.365Z");
    expect(time({}, "createdAt")).toBeNull();
  });

  it("maps the dashboard summary the Factory sends", async () => {
    vi.mocked(factoryFetch).mockResolvedValue({
      total_projects: 3,
      total_agent_roles: 7,
      pending_approval_gates: 3,
      system_status: "OPERATIONAL",
      overall_quality_avg: 91.4,
      llm_token_usage_total: 30150,
      estimated_llm_cost_usd: 0.009,
    });
    expect(await getDashboardSummary()).toEqual({
      totalProjects: 3,
      agentRoles: 7,
      pendingApprovals: 3,
      systemStatus: "operational",
      averageQuality: 91.4,
      llmTokensUsed: 30150,
      llmCostUsd: 0.009,
    });
  });

  it("keeps the Factory's plain-text log lines and station on an execution", async () => {
    vi.mocked(factoryFetch).mockResolvedValue({
      execution_id: "exec-1",
      project_id: "proj-1",
      station: "Deploy",
      input_payload: { project: "FleetTrack" },
      status: "COMPLETED",
      latency_seconds: 0.21,
      started_at: 1797948397.5,
      logs: ["Deploy station completed", "Quality gate passed"],
    });
    const execution = await getExecution("exec-1");
    expect(execution.status).toBe("completed");
    expect(execution.projectName).toBe("FleetTrack");
    expect(execution.durationMs).toBe(210);
    expect(execution.logs.map((l) => l.message)).toEqual([
      "Deploy station completed",
      "Quality gate passed",
    ]);
    expect(execution.pipeline).toHaveLength(1);
  });
});
