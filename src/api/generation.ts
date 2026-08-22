import { z } from "zod";
import { factoryFetch } from "./client";
import { asRecord, str, strList, unwrap } from "./normalize";
import type { ProjectDeliveryResult } from "@/types/factory";

/**
 * Canonical generation contract of the real Factory backend:
 *
 *   POST /api/v1/projects/generate
 *   { "prompt": string, "project_name": string, "output_dir"?: string }
 *
 * No UI-only concepts (project type, technologies, quality level) are sent —
 * the backend's PromptIntentTranslator derives all of that from the prompt.
 */
export const generationRequestSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(20, "Describe the requirement in at least 20 characters.")
    .max(8000, "Requirement is too long."),
  projectName: z.string().trim().min(1).max(120).optional(),
  outputDir: z.string().trim().min(1).optional(),
});

export type GenerationRequestInput = z.input<typeof generationRequestSchema>;

/** Derives a backend-safe project name when the user did not provide one. */
export function deriveProjectName(prompt: string): string {
  const slug = prompt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .split("-")
    .filter(Boolean)
    .slice(0, 5)
    .join("-");
  return slug || "factory-project";
}

function stringList(source: Record<string, unknown>, ...keys: string[]): string[] {
  for (const key of keys) {
    const value = source[key];
    if (Array.isArray(value)) {
      return value
        .map((item) =>
          typeof item === "string" ? item : (str(asRecord(item), "path", "name", "id") ?? null),
        )
        .filter((item): item is string => Boolean(item));
    }
  }
  return [];
}

function recordOrNull(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

/**
 * Normalizes the JSON produced by ProjectDeliveryResult.to_dict() into a typed
 * frontend DTO. The HTTP body is plain JSON — never a model instance — so every
 * field is read defensively here and nowhere else in the app.
 */
export function normalizeDeliveryResult(payload: unknown): ProjectDeliveryResult {
  const raw = unwrap(payload, "result", "delivery", "project");
  return {
    requestId: str(raw, "request_id", "requestId"),
    projectId: str(raw, "project_id", "projectId", "id"),
    projectName: str(raw, "project_name", "projectName", "name"),
    status: str(raw, "status", "state"),
    outputDirectory: str(raw, "output_directory", "outputDirectory", "output_dir"),
    writtenFiles: stringList(raw, "written_files", "writtenFiles", "files"),
    artifacts: stringList(raw, "artifacts"),
    specification: recordOrNull(raw["specification"]),
    validationResults: recordOrNull(raw["validation_results"] ?? raw["validationResults"]),
    securityResults: recordOrNull(raw["security_results"] ?? raw["securityResults"]),
    packagingStatus:
      typeof raw["packaging_status"] === "string"
        ? (raw["packaging_status"] as string)
        : str(asRecord(raw["packaging_status"]), "status"),
    errors: strList(raw, "errors"),
    executionId: str(raw, "execution_id", "executionId"),
  };
}

/** Submits the user's requirement using the exact backend request schema. */
export async function startGeneration(
  input: GenerationRequestInput,
): Promise<ProjectDeliveryResult> {
  const payload = generationRequestSchema.parse(input);
  const body: Record<string, unknown> = {
    prompt: payload.prompt,
    project_name: payload.projectName?.trim() || deriveProjectName(payload.prompt),
  };
  if (payload.outputDir) body["output_dir"] = payload.outputDir;

  return normalizeDeliveryResult(
    await factoryFetch<unknown>("/v1/projects/generate", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  );
}

/** Starts execution for a project the backend has already generated. */
export async function executeProject(projectId: string): Promise<{ executionId: string | null }> {
  const raw = unwrap(
    await factoryFetch<unknown>(`/v1/projects/${projectId}/execute`, { method: "POST" }),
    "execution",
  );
  return { executionId: str(raw, "execution_id", "executionId", "id") };
}
