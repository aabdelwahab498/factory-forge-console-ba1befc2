import { z } from "zod";
import { IS_LIVE, FactoryApiError, factoryFetch } from "./client";
import type { GenerationAccepted, GenerationConfiguration } from "@/types/factory";

export const generationRequestSchema = z.object({
  requirement: z
    .string()
    .min(20, "Describe the requirement in at least 20 characters.")
    .max(8000, "Requirement is too long."),
  /** Omitted when the user leaves classification to the Factory (auto-detect). */
  projectType: z.string().min(1).optional(),
  /** slotId -> technology id, validated against the Factory capability catalog. */
  selections: z.record(z.string(), z.string()).default({}),
  qualityLevel: z.string().min(1),
});

export type GenerationRequestInput = GenerationConfiguration;

/**
 * Submits a generation request to the Factory control plane.
 * In demo mode this deliberately fails instead of fabricating an execution —
 * the Console never invents a successful Factory run.
 */
export async function startGeneration(
  input: GenerationRequestInput,
): Promise<GenerationAccepted> {
  const payload = generationRequestSchema.parse(input);
  if (!IS_LIVE) {
    throw new FactoryApiError(
      "The Factory Control Plane is not configured, so no generation can be started.",
      0,
      "not_configured",
    );
  }
  return factoryFetch<GenerationAccepted>("/v1/generation", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
