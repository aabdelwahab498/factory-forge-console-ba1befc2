import { FACTORY_API_URL, FactoryApiError, factoryFetch } from "./client";
import { asRecord, humanize, str } from "./normalize";
import { componentStatus, getDashboardSummary } from "./platform";
import type { FactoryHealth, FactoryHealthComponent } from "@/types/factory";

/** The Factory does not report an environment; it follows the connected host. */
function environmentLabel(): string {
  try {
    const host = new URL(FACTORY_API_URL).hostname;
    return host === "localhost" || host === "127.0.0.1" ? "Local" : "Production";
  } catch {
    return "—";
  }
}

/**
 * Health comes from the Factory's own GET /health (served at the root, outside
 * /api). If a backend does not expose it, availability is derived from
 * GET /api/v1/dashboard/summary. Nothing is fabricated: failures surface as-is.
 */
export async function getFactoryHealth(): Promise<FactoryHealth> {
  try {
    const raw = asRecord(await factoryFetch<unknown>("/health", undefined, ""));
    const parts = { ...asRecord(raw["dependencies"]), ...asRecord(raw["providers"]) };
    const components: FactoryHealthComponent[] = Object.entries(parts).map(([id, value]) => ({
      id,
      name: humanize(id),
      status: componentStatus(typeof value === "string" ? value : null),
    }));
    return {
      status: componentStatus(str(raw, "status", "health")),
      version: str(raw, "version") ?? "—",
      environment: environmentLabel(),
      components,
    };
  } catch (cause) {
    if (!(cause instanceof FactoryApiError) || cause.status !== 404) throw cause;
  }

  const summary = await getDashboardSummary();
  return {
    status: summary.systemStatus,
    version: "—",
    environment: environmentLabel(),
    components: [
      {
        id: "api",
        name: "Factory REST API",
        status: summary.systemStatus,
        detail: "Reported by /api/v1/dashboard/summary",
      },
    ],
  };
}
