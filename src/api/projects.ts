import { factoryFetch } from "./client";
import { arrayOf, str, time, unwrap, type Raw } from "./normalize";
import type { GateStatus, Project } from "@/types/factory";

function projectStatus(value: string | null): Project["status"] {
  const v = (value ?? "").toLowerCase();
  if (v === "generated" || v === "completed" || v === "ready") return "generated";
  if (v === "generating" || v === "running" || v === "in_progress") return "generating";
  if (v === "draft" || v === "created" || v === "queued" || v === "pending") return "draft";
  if (v === "failed" || v === "error") return "failed";
  return "unknown";
}

function gate(value: string | null): GateStatus {
  const v = (value ?? "").toLowerCase();
  if (v === "pass" || v === "passed" || v === "ok") return "pass";
  if (v === "fail" || v === "failed") return "fail";
  if (v === "warning" || v === "warn") return "warning";
  return "not_available";
}

function toProject(raw: Raw, index = 0): Project {
  return {
    id: str(raw, "id", "projectId", "project_id") ?? `project_${index}`,
    name: str(raw, "name", "projectName", "title") ?? "Untitled project",
    description: str(raw, "description", "requirement", "summary") ?? "",
    technology: str(raw, "technology", "stack", "framework", "domain") ?? "—",
    language: str(raw, "language", "primaryLanguage") ?? "—",
    status: projectStatus(str(raw, "status", "state")),
    quality: gate(str(raw, "quality", "qualityStatus", "gate")),
    lastExecutionAt: time(raw, "lastExecutionAt", "last_execution_at", "lastRunAt"),
    updatedAt: time(raw, "updatedAt", "modifiedAt", "createdAt") ?? "",
  };
}

export async function listProjects(): Promise<Project[]> {
  return arrayOf(await factoryFetch<unknown>("/v1/projects"), "projects").map(toProject);
}

export async function getProject(id: string): Promise<Project> {
  const raw = unwrap(await factoryFetch<unknown>(`/v1/projects/${id}`), "project");
  return { ...toProject(raw), id: str(raw, "id", "projectId") ?? id };
}

/** Creates a project record on the Factory backend (POST /api/v1/projects). */
export async function createProject(input: {
  name: string;
  description?: string;
}): Promise<Project> {
  const raw = unwrap(
    await factoryFetch<unknown>("/v1/projects", {
      method: "POST",
      body: JSON.stringify({
        name: input.name,
        ...(input.description ? { description: input.description } : {}),
      }),
    }),
    "project",
  );
  return toProject(raw);
}
