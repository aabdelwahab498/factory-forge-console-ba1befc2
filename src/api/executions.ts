import { factoryFetch } from "./client";
import type { Execution, ExecutionDetail } from "@/types/factory";

export async function listExecutions(): Promise<Execution[]> {
  return factoryFetch<Execution[]>("/v1/executions");
}

export async function getExecution(id: string): Promise<ExecutionDetail> {
  return factoryFetch<ExecutionDetail>(`/v1/executions/${id}`);
}

export async function cancelExecution(id: string): Promise<void> {
  await factoryFetch<unknown>(`/v1/executions/${id}/cancel`, { method: "POST" });
}
