import { IS_LIVE, factoryFetch } from "./client";
import { demoArtifacts } from "./fixtures";
import type { Artifact } from "@/types/factory";

export async function listArtifacts(): Promise<Artifact[]> {
  if (!IS_LIVE) return demoArtifacts;
  return factoryFetch<Artifact[]>("/v1/artifacts");
}

export async function getArtifact(id: string): Promise<Artifact> {
  if (!IS_LIVE) {
    const found = demoArtifacts.find((a) => a.id === id);
    if (!found) throw new Error("Artifact not found");
    return found;
  }
  return factoryFetch<Artifact>(`/v1/artifacts/${id}`);
}
