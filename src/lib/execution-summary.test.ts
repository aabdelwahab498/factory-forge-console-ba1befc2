import { describe, expect, it } from "vitest";
import { executionSnapshot, executionSummaryInput } from "./execution-summary";
import type { ExecutionDetail } from "@/types/factory";

const execution: ExecutionDetail = {
  id: "run-1", projectId: "project-1", projectName: "Private project name",
  workflow: "factory", status: "failed", startedAt: "", durationMs: null,
  quality: "not_available", pipeline: [], logs: [], artifactIds: [],
  qualityReportId: null, errors: [{ code: "TEST_FAILED", stage: "test", message: "One test failed" }],
};

describe("execution summary input", () => {
  it("requires explicit consent before sending results", () => {
    expect(executionSummaryInput.safeParse({ consent: false, snapshot: "{}" }).success).toBe(false);
    expect(executionSummaryInput.safeParse({ consent: true, snapshot: "{}" }).success).toBe(true);
  });
  it("uses actual failures and unknown quality without inventing success", () => {
    const snapshot = JSON.parse(executionSnapshot(execution));
    expect(snapshot.status).toBe("failed");
    expect(snapshot.quality).toBe("not_available");
    expect(snapshot.errors[0].message).toBe("One test failed");
    expect(snapshot.projectName).toBeUndefined();
  });
  it("bounds logs to the latest 60 lines and limits each message", () => {
    const logs = Array.from({ length: 100 }, (_, i) => ({ ts: "", level: "info" as const, source: "factory", message: `${i}:` + "x".repeat(1000) }));
    const snapshot = JSON.parse(executionSnapshot({ ...execution, logs }));
    expect(snapshot.logs).toHaveLength(60);
    expect(snapshot.logs[0].message.startsWith("40:")).toBe(true);
    expect(snapshot.logs[59].message.length).toBe(500);
    expect(executionSummaryInput.safeParse({ consent: true, snapshot: executionSnapshot({ ...execution, logs }) }).success).toBe(true);
  });
});