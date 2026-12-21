import { z } from "zod";
import type { ExecutionDetail } from "@/types/factory";

// Only a bounded, explicit subset of the displayed Factory response leaves the app.
export const executionSummaryInput = z.object({
  consent: z.literal(true),
  snapshot: z.string().min(1).max(120_000),
});

export function executionSnapshot(execution: ExecutionDetail): string {
  return JSON.stringify({
    id: execution.id,
    status: execution.status,
    durationMs: execution.durationMs,
    quality: execution.quality,
    pipeline: execution.pipeline.slice(0, 50).map((step) => ({
      name: step.name.slice(0, 200),
      state: step.state,
      message: step.message?.slice(0, 500),
    })),
    errors: execution.errors.slice(0, 20).map((error) => ({
      code: error.code.slice(0, 100),
      stage: error.stage.slice(0, 200),
      message: error.message.slice(0, 500),
    })),
    logs: execution.logs.slice(-60).map((log) => ({
      level: log.level,
      source: log.source.slice(0, 100),
      message: log.message.slice(0, 500),
    })),
    artifactCount: execution.artifactIds.length,
    scope: "Snapshot only: up to 50 stages, 20 errors and the latest 60 log lines; messages shortened to 500 characters.",
  });
}