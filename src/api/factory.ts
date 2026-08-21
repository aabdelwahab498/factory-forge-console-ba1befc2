import { IS_LIVE, factoryFetch } from "./client";
import { demoActivity, demoHealth, demoStats } from "./fixtures";
import type { ActivityEvent, FactoryHealth, FactoryStats } from "@/types/factory";

export async function getFactoryHealth(): Promise<FactoryHealth> {
  if (!IS_LIVE) return demoHealth;
  return factoryFetch<FactoryHealth>("/v1/factory/health");
}

export async function getFactoryStats(): Promise<FactoryStats> {
  if (!IS_LIVE) return demoStats;
  return factoryFetch<FactoryStats>("/v1/factory/stats");
}

export async function getActivity(): Promise<ActivityEvent[]> {
  if (!IS_LIVE) return demoActivity;
  return factoryFetch<ActivityEvent[]>("/v1/factory/activity");
}
