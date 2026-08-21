import { z } from "zod";
import { IS_LIVE, FactoryApiError, factoryFetch } from "./client";
import type { GenerationAccepted, GenerationRequest } from "@/types/factory";

export const generationRequestSchema = z.object({
  requirement: z
    .string()
    .min(20, "Describe the requirement in at least 20 characters.")
    .max(8000, "Requirement is too long."),
  technology: z.string().min(1),
  architecture: z.string().min(1),
  database: z.string().min(1),
  provider: z.string().min(1),
  qualityLevel: z.string().min(1),
});

/**
 * Submits a generation request to the Factory control plane.
 * In demo mode this deliberately fails instead of fabricating an execution —
 * the Console never invents a successful Factory run.
 */
export async function startGeneration(input: GenerationRequest): Promise<GenerationAccepted> {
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
