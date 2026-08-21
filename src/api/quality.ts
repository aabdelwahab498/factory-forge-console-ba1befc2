import { factoryFetch } from "./client";
import type { QualityReport } from "@/types/factory";

export async function getQualityOverview(): Promise<QualityReport> {
  return factoryFetch<QualityReport>("/v1/quality");
}

export async function getQualityReport(id: string): Promise<QualityReport> {
  return factoryFetch<QualityReport>(`/v1/quality/reports/${id}`);
}
