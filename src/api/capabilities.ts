import { factoryFetch } from "./client";
import { list, num, str, strList, unwrap, type Raw } from "./normalize";
import type {
  FactoryCapabilityCatalog,
  FactoryClassification,
  FactoryProjectType,
  FactoryTechnology,
} from "@/types/factory";

/**
 * Capability adapter. The Factory backend owns which project types,
 * technologies and configuration slots exist — the Console only renders them.
 * Missing collections normalize to empty arrays: the UI then shows nothing
 * rather than inventing options.
 */
function toProjectType(raw: Raw, index: number): FactoryProjectType {
  return {
    id: str(raw, "id", "key", "type") ?? `type_${index}`,
    name: str(raw, "name", "label", "title") ?? `Type ${index + 1}`,
    description: str(raw, "description", "summary") ?? "",
    examples: strList(raw, "examples", "samples"),
    factories: strList(raw, "factories", "categories"),
    slots: list(raw, "slots", "configuration", "options").map((slot, i) => ({
      id: str(slot, "id", "key") ?? `slot_${i}`,
      label: str(slot, "label", "name") ?? `Option ${i + 1}`,
      required: slot["required"] === true,
      optionIds: strList(slot, "optionIds", "options", "technologies"),
    })),
  };
}

function toTechnology(raw: Raw, index: number): FactoryTechnology {
  return {
    id: str(raw, "id", "key", "slug") ?? `tech_${index}`,
    name: str(raw, "name", "label") ?? `Technology ${index + 1}`,
    description: str(raw, "description", "summary") ?? "",
    category: str(raw, "category", "kind", "slot") ?? "general",
    projectTypes: strList(raw, "projectTypes", "types"),
    languages: strList(raw, "languages"),
    frameworks: strList(raw, "frameworks"),
    capabilities: strList(raw, "capabilities"),
  };
}

export async function getCapabilityCatalog(): Promise<FactoryCapabilityCatalog> {
  const raw = unwrap(
    await factoryFetch<unknown>("/v1/factory/capabilities"),
    "capabilities",
    "catalog",
  );
  return {
    projectTypes: list(raw, "projectTypes", "types", "categories").map(toProjectType),
    technologies: list(raw, "technologies", "stacks", "tech").map(toTechnology),
    qualityLevels: strList(raw, "qualityLevels", "quality", "levels"),
  };
}

export async function classifyRequirement(requirement: string): Promise<FactoryClassification> {
  const raw = unwrap(
    await factoryFetch<unknown>("/v1/generation/classify", {
      method: "POST",
      body: JSON.stringify({ requirement }),
    }),
    "classification",
  );
  const recommendedRaw = unwrap(raw["recommended"] ?? raw["selections"] ?? {}, "technologies");
  const recommended: Record<string, string> = {};
  for (const [key, value] of Object.entries(recommendedRaw)) {
    if (typeof value === "string") recommended[key] = value;
  }
  const rationale = str(raw, "rationale", "reasoning", "explanation");
  return {
    projectTypeId: str(raw, "projectTypeId", "projectType", "type") ?? "",
    confidence: num(raw, "confidence", "score"),
    recommended,
    factories: strList(raw, "factories", "selectedFactories"),
    ...(rationale ? { rationale } : {}),
  };
}
