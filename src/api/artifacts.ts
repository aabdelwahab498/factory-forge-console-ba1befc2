import { factoryFetch } from "./client";
import type { Artifact } from "@/types/factory";

export async function listArtifacts(): Promise<Artifact[]> {
  return factoryFetch<Artifact[]>("/v1/artifacts");
}

export async function getArtifact(id: string): Promise<Artifact> {
  return factoryFetch<Artifact>(`/v1/artifacts/${id}`);
}
