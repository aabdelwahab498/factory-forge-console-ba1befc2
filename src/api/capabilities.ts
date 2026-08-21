import { IS_LIVE, factoryFetch } from "./client";
import { demoCapabilityCatalog, demoClassify } from "./capabilities.fixtures";
import type { FactoryCapabilityCatalog, FactoryClassification } from "@/types/factory";

/**
 * Capability adapter. The Factory backend owns which project types,
 * technologies and configuration slots exist — the Console only renders them.
 * Point these paths at the real contract when it is published.
 */
export async function getCapabilityCatalog(): Promise<FactoryCapabilityCatalog> {
  if (!IS_LIVE) return demoCapabilityCatalog;
  return factoryFetch<FactoryCapabilityCatalog>("/v1/factory/capabilities");
}

export async function classifyRequirement(requirement: string): Promise<FactoryClassification> {
  if (!IS_LIVE) return demoClassify(requirement);
  return factoryFetch<FactoryClassification>("/v1/generation/classify", {
    method: "POST",
    body: JSON.stringify({ requirement }),
  });
}
