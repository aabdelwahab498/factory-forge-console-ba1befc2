import { factoryFetch } from "./client";
import { arrayOf, str, strList, type Raw } from "./normalize";
import type { Agent, Workflow } from "@/types/factory";

function toAgent(raw: Raw, index: number): Agent {
  const status = (str(raw, "status", "state") ?? "").toLowerCase();
  return {
    id: str(raw, "id", "agentId") ?? `agent_${index}`,
    name: str(raw, "name", "title") ?? "Agent",
    role: str(raw, "role", "type") ?? "—",
    capability: str(raw, "capability", "capabilities", "specialization") ?? "—",
    status: (["ready", "busy", "offline"].includes(status) ? status : "unknown") as Agent["status"],
    currentTask: str(raw, "currentTask", "task", "activeTask"),
    lastActivityAt: str(raw, "lastActivityAt", "lastSeenAt", "updatedAt"),
  };
}

function toWorkflow(raw: Raw, index: number): Workflow {
  const status = (str(raw, "status", "state") ?? "").toLowerCase();
  return {
    id: str(raw, "id", "workflowId") ?? `workflow_${index}`,
    name: str(raw, "name", "title") ?? "Workflow",
    version: str(raw, "version", "rev") ?? "—",
    description: str(raw, "description", "summary") ?? "",
    stages: strList(raw, "stages", "steps", "phases"),
    status: (["available", "disabled"].includes(status) ? status : "unknown") as Workflow["status"],
    lastRunAt: str(raw, "lastRunAt", "lastExecutedAt"),
  };
}

export async function listAgents(): Promise<Agent[]> {
  return arrayOf(await factoryFetch<unknown>("/v1/agents"), "agents").map(toAgent);
}

export async function listWorkflows(): Promise<Workflow[]> {
  return arrayOf(await factoryFetch<unknown>("/v1/workflows"), "workflows").map(toWorkflow);
}
