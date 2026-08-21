import { factoryFetch } from "./client";
import type { Agent, Workflow } from "@/types/factory";

export async function listAgents(): Promise<Agent[]> {
  return factoryFetch<Agent[]>("/v1/agents");
}

export async function listWorkflows(): Promise<Workflow[]> {
  return factoryFetch<Workflow[]>("/v1/workflows");
}
