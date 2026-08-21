import { factoryFetch } from "./client";
import type { Project } from "@/types/factory";

export async function listProjects(): Promise<Project[]> {
  return factoryFetch<Project[]>("/v1/projects");
}

export async function getProject(id: string): Promise<Project> {
  return factoryFetch<Project>(`/v1/projects/${id}`);
}
