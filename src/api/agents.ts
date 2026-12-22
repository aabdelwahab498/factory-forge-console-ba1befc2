import { factoryFetch } from "./client";
import { arrayOf, humanize, str, strList, time, type Raw } from "./normalize";
import type { Agent, Workflow } from "@/types/factory";

function toAgent(raw: Raw, index: number): Agent {
  const status = (str(raw, "status", "state") ?? "").toLowerCase();
  return {
    id: str(raw, "id", "agentId", "role") ?? `agent_${index}`,
    name:
      str(raw, "name", "title") ??
      (str(raw, "role") ? humanize(str(raw, "role") as string) : "Agent"),
    role: str(raw, "role", "type") ?? "—",
    capability: str(raw, "capability", "capabilities", "specialization", "station") ?? "—",
    status: (["ready", "busy", "offline"].includes(status) ? status : "unknown") as Agent["status"],
    currentTask: str(raw, "currentTask", "task", "activeTask"),
    lastActivityAt: time(raw, "lastActivityAt", "lastSeenAt", "updatedAt"),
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
    lastRunAt: time(raw, "lastRunAt", "lastExecutedAt"),
  };
}

export async function listAgents(): Promise<Agent[]> {
  return arrayOf(await factoryFetch<unknown>("/v1/agents"), "agents").map(toAgent);
}

export async function listWorkflows(): Promise<Workflow[]> {
  return arrayOf(await factoryFetch<unknown>("/v1/workflows"), "workflows").map(toWorkflow);
}
