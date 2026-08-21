import { factoryFetch } from "./client";
import type { FactoryCapabilityCatalog, FactoryClassification } from "@/types/factory";

/**
 * Capability adapter. The Factory backend owns which project types,
 * technologies and configuration slots exist — the Console only renders them.
 */
export async function getCapabilityCatalog(): Promise<FactoryCapabilityCatalog> {
  return factoryFetch<FactoryCapabilityCatalog>("/v1/factory/capabilities");
}

export async function classifyRequirement(requirement: string): Promise<FactoryClassification> {
  return factoryFetch<FactoryClassification>("/v1/generation/classify", {
    method: "POST",
    body: JSON.stringify({ requirement }),
  });
}
