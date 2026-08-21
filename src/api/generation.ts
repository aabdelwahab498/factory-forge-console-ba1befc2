import { z } from "zod";
import { IS_LIVE, FactoryApiError, factoryFetch } from "./client";
import { num, str, strList, unwrap } from "./normalize";
import type { GenerationConfiguration, GenerationResult } from "@/types/factory";

export const generationRequestSchema = z.object({
  requirement: z
    .string()
    .min(20, "Describe the requirement in at least 20 characters.")
    .max(8000, "Requirement is too long."),
  /** Omitted when the user leaves classification to the Factory (the default). */
  projectType: z.string().min(1).optional(),
  /** slotId -> technology id, only sent when the user opens Advanced configuration. */
  selections: z.record(z.string(), z.string()).default({}),
  qualityLevel: z.string().min(1).optional(),
});

export type GenerationRequestInput = GenerationConfiguration;

function toResult(payload: unknown): GenerationResult {
  const raw = unwrap(payload, "project", "generation");
  const plan = unwrap(raw["plan"] ?? raw["factory_plan"] ?? raw, "architecture");
  const arch = unwrap(plan["architecture"] ?? plan["stack"] ?? plan, "stack");
  return {
    projectId: str(raw, "projectId", "id", "project_id"),
    executionId: str(raw, "executionId", "execution_id", "runId"),
    status: str(raw, "status", "state"),
    plan: {
      projectName: str(plan, "projectName", "name", "title") ?? str(raw, "name"),
      understanding: str(plan, "understanding", "intent", "interpretation"),
      projectType: str(plan, "projectType", "type", "classification"),
      architecture:
        typeof plan["architecture"] === "string" ? (plan["architecture"] as string) : str(arch, "name", "style"),
      frontend: str(arch, "frontend", "frontendTechnology", "ui"),
      backend: str(arch, "backend", "backendTechnology", "api"),
      database: str(arch, "database", "databaseTechnology", "storage"),
      ai: str(arch, "ai", "aiService", "llm"),
      apiContract: str(arch, "apiContract", "contract"),
      factories: strList(plan, "factories", "selectedFactories", "factoryPlan"),
      rationale: str(plan, "rationale", "reasoning", "explanation"),
    },
  };
}

/**
 * Submits the user's natural-language requirement to the existing Factory
 * backend. All understanding, classification, technology selection and
 * generation happen there — the Console only forwards intent and renders
 * whatever plan the backend returns.
 */
export async function startGeneration(input: GenerationRequestInput): Promise<GenerationResult> {
  const payload = generationRequestSchema.parse(input);
  if (!IS_LIVE) {
    throw new FactoryApiError(
      "The Factory Control Plane is not configured, so no generation can be started.",
      0,
      "not_configured",
    );
  }
  const body: Record<string, unknown> = { requirement: payload.requirement };
  if (payload.projectType) body["project_type"] = payload.projectType;
  if (Object.keys(payload.selections).length > 0) body["technologies"] = payload.selections;
  if (payload.qualityLevel) body["quality_level"] = payload.qualityLevel;

  return toResult(
    await factoryFetch<unknown>("/v1/projects/generate", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  );
}

/** Starts execution for a project the backend has already planned. */
export async function executeProject(projectId: string): Promise<{ executionId: string | null }> {
  if (!IS_LIVE) throw new FactoryApiError("The Factory Control Plane is not configured.", 0, "not_configured");
  const raw = unwrap(await factoryFetch<unknown>(`/v1/projects/${projectId}/execute`, { method: "POST" }), "execution");
  return { executionId: str(raw, "executionId", "execution_id", "id") };
}

/** Optional numeric echo helper kept for plan rendering. */
export const planNumber = num;
