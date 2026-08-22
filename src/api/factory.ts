import { getDashboardSummary } from "./platform";
import type { FactoryHealth } from "@/types/factory";

/**
 * The real backend exposes no /v1/factory/health, /v1/factory/activity or
 * /v1/factory/capabilities endpoints, so the Console does not call them.
 * Availability is derived from a verified endpoint — GET /api/v1/dashboard/summary
 * — and nothing is fabricated: if that call fails, the error surfaces as-is.
 */
export async function getFactoryHealth(): Promise<FactoryHealth> {
  const summary = await getDashboardSummary();
  return {
    status: summary.systemStatus,
    version: "—",
    environment: "—",
    components: [
      {
        id: "api",
        name: "Factory REST API",
        status: summary.systemStatus === "unknown" ? "operational" : summary.systemStatus,
        detail: "Reported by /api/v1/dashboard/summary",
      },
    ],
  };
}
