import { factoryFetch } from "./client";
import { arrayOf, num, str, unwrap, list } from "./normalize";
import type {
  ActivityEvent,
  ComponentStatus,
  FactoryHealth,
  FactoryStats,
  ResourceState,
} from "@/types/factory";

function componentStatus(value: string | null): ComponentStatus {
  const v = (value ?? "").toLowerCase();
  if (v === "operational" || v === "healthy" || v === "ok" || v === "up") return "operational";
  if (v === "degraded" || v === "warning") return "degraded";
  if (v === "down" || v === "unhealthy" || v === "error") return "down";
  return "unknown";
}

export async function getFactoryHealth(): Promise<FactoryHealth> {
  const raw = unwrap(await factoryFetch<unknown>("/v1/factory/health"), "health");
  return {
    status: componentStatus(str(raw, "status", "health", "state")),
    version: str(raw, "version", "build") ?? "—",
    environment: str(raw, "environment", "env") ?? "—",
    components: list(raw, "components", "services", "checks").map((c, i) => ({
      id: str(c, "id", "key", "name") ?? `component_${i}`,
      name: str(c, "name", "id") ?? `Component ${i + 1}`,
      status: componentStatus(str(c, "status", "state")),
      ...(str(c, "detail", "message") ? { detail: str(c, "detail", "message") as string } : {}),
    })),
  };
}

export async function getFactoryStats(): Promise<FactoryStats> {
  const raw = unwrap(await factoryFetch<unknown>("/v1/factory/stats"), "stats");
  return {
    activeProjects: num(raw, "activeProjects", "projects") ?? 0,
    runningExecutions: num(raw, "runningExecutions", "executionsRunning") ?? 0,
    successfulGenerations: num(raw, "successfulGenerations", "generations") ?? 0,
    qualityGatePassRate: num(raw, "qualityGatePassRate", "passRate"),
  };
}

const KINDS: ActivityEvent["kind"][] = ["execution", "quality", "artifact", "system"];
const STATES: ResourceState[] = [
  "idle",
  "loading",
  "running",
  "success",
  "warning",
  "error",
  "unknown",
];

export async function getActivity(): Promise<ActivityEvent[]> {
  return arrayOf(await factoryFetch<unknown>("/v1/factory/activity"), "activity", "events").map(
    (raw, i) => {
      const kind = (str(raw, "kind", "type", "category") ?? "").toLowerCase();
      const state = (str(raw, "status", "state", "level") ?? "").toLowerCase();
      return {
        id: str(raw, "id", "eventId") ?? `activity_${i}`,
        ts: str(raw, "ts", "timestamp", "createdAt") ?? "",
        kind: (KINDS.find((k) => k === kind) ?? "system") as ActivityEvent["kind"],
        message: str(raw, "message", "description", "detail") ?? "",
        status: (STATES.find((s) => s === state) ?? "unknown") as ResourceState,
      };
    },
  );
}
