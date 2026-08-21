import { factoryFetch } from "./client";
import type { ActivityEvent, FactoryHealth, FactoryStats } from "@/types/factory";

export async function getFactoryHealth(): Promise<FactoryHealth> {
  return factoryFetch<FactoryHealth>("/v1/factory/health");
}

export async function getFactoryStats(): Promise<FactoryStats> {
  return factoryFetch<FactoryStats>("/v1/factory/stats");
}

export async function getActivity(): Promise<ActivityEvent[]> {
  return factoryFetch<ActivityEvent[]>("/v1/factory/activity");
}
