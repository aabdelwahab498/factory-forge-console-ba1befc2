import { factoryFetch } from "./client";
import { arrayOf, num, str, time, unwrap, type Raw } from "./normalize";
import type { Artifact, ArtifactType } from "@/types/factory";

const TYPES: ArtifactType[] = [
  "source_code",
  "architecture",
  "documentation",
  "tests",
  "report",
  "configuration",
  "build",
];

function toArtifact(raw: Raw, index = 0): Artifact {
  const type = (str(raw, "type", "kind", "category") ?? "").toLowerCase();
  const status = (str(raw, "status", "state") ?? "").toLowerCase();
  const path = str(raw, "path", "location", "url");
  const preview = str(raw, "preview", "excerpt");
  return {
    id: str(raw, "id", "artifactId") ?? `artifact_${index}`,
    name: str(raw, "name", "filename", "title") ?? "Artifact",
    type: (TYPES.find((t) => t === type) ?? "report") as ArtifactType,
    projectId: str(raw, "projectId", "project_id") ?? "",
    projectName: str(raw, "projectName", "project") ?? "—",
    createdAt: time(raw, "createdAt", "generatedAt", "timestamp") ?? "",
    sizeBytes: num(raw, "sizeBytes", "size", "bytes"),
    status: (["available", "pending", "expired"].includes(status)
      ? status
      : "unknown") as Artifact["status"],
    ...(path ? { path } : {}),
    ...(preview ? { preview } : {}),
  };
}

export async function listArtifacts(): Promise<Artifact[]> {
  return arrayOf(await factoryFetch<unknown>("/v1/artifacts"), "artifacts").map(toArtifact);
}

export async function getArtifact(id: string): Promise<Artifact> {
  const raw = unwrap(await factoryFetch<unknown>(`/v1/artifacts/${id}`), "artifact");
  return { ...toArtifact(raw), id: str(raw, "id", "artifactId") ?? id };
}
