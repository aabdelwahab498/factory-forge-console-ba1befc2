import { IS_LIVE, factoryFetch } from "./client";
import { demoQualityReports } from "./fixtures";
import type { QualityReport } from "@/types/factory";

export async function getQualityOverview(): Promise<QualityReport> {
  if (!IS_LIVE) return demoQualityReports["qr_api_test"]!;
  return factoryFetch<QualityReport>("/v1/quality/overview");
}

export async function getQualityReport(id: string): Promise<QualityReport> {
  if (!IS_LIVE) {
    const found = demoQualityReports[id];
    if (!found) throw new Error("Quality report not found");
    return found;
  }
  return factoryFetch<QualityReport>(`/v1/quality/reports/${id}`);
}
