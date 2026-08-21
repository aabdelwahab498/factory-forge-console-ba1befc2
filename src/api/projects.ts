import { IS_LIVE, factoryFetch } from "./client";
import { demoProjects } from "./fixtures";
import type { Project } from "@/types/factory";

export async function listProjects(): Promise<Project[]> {
  if (!IS_LIVE) return demoProjects;
  return factoryFetch<Project[]>("/v1/projects");
}

export async function getProject(id: string): Promise<Project> {
  if (!IS_LIVE) {
    const found = demoProjects.find((p) => p.id === id);
    if (!found) throw new Error("Project not found");
    return found;
  }
  return factoryFetch<Project>(`/v1/projects/${id}`);
}
