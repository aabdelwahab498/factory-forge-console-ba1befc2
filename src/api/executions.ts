import { IS_LIVE, factoryFetch } from "./client";
import { demoExecutions } from "./fixtures";
import type { Execution, ExecutionDetail } from "@/types/factory";

export async function listExecutions(): Promise<Execution[]> {
  if (!IS_LIVE) return demoExecutions.map(({ pipeline: _p, logs: _l, ...rest }) => rest);
  return factoryFetch<Execution[]>("/v1/executions");
}

export async function getExecution(id: string): Promise<ExecutionDetail> {
  if (!IS_LIVE) {
    const found = demoExecutions.find((e) => e.id === id);
    if (!found) throw new Error("Execution not found");
    return found;
  }
  return factoryFetch<ExecutionDetail>(`/v1/executions/${id}`);
}

export async function cancelExecution(id: string): Promise<void> {
  if (!IS_LIVE) throw new Error("The Factory Control Plane is not configured.");
  await factoryFetch<unknown>(`/v1/executions/${id}/cancel`, { method: "POST" });
}
