import { IS_LIVE, factoryFetch } from "./client";
import { demoAgents, demoWorkflows } from "./fixtures";
import type { Agent, Workflow } from "@/types/factory";

export async function listAgents(): Promise<Agent[]> {
  if (!IS_LIVE) return demoAgents;
  return factoryFetch<Agent[]>("/v1/agents");
}

export async function listWorkflows(): Promise<Workflow[]> {
  if (!IS_LIVE) return demoWorkflows;
  return factoryFetch<Workflow[]>("/v1/workflows");
}
