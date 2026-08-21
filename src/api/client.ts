import type { DataSource } from "@/types/factory";

/**
 * Backend base URL. Configured via environment only — never hardcode
 * credentials or production hosts in source.
 */
export const FACTORY_API_URL: string =
  (import.meta.env["VITE_FACTORY_API_URL"] as string | undefined)?.replace(/\/$/, "") ?? "";

/** Every Factory REST route is served under this prefix by the existing backend. */
export const API_PREFIX = "/api";

/** When no backend URL is configured the Console runs on clearly-labelled fixtures. */
export const IS_LIVE = FACTORY_API_URL.length > 0;
export const DATA_SOURCE: DataSource = IS_LIVE ? "live" : "demo";

export class FactoryApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code = "factory_error") {
    super(message);
    this.name = "FactoryApiError";
    this.status = status;
    this.code = code;
  }
}

export async function factoryFetch<T>(path: string, init?: RequestInit): Promise<T> {
  if (!IS_LIVE) {
    throw new FactoryApiError(
      "The Factory Control Plane is not configured.",
      0,
      "not_configured",
    );
  }

  let res: Response;
  try {
    res = await fetch(`${FACTORY_API_URL}${API_PREFIX}${path}`, {
      ...init,
      headers: {
        "content-type": "application/json",
        accept: "application/json",
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new FactoryApiError("The Factory Control Plane could not be reached.", 0, "unreachable");
  }

  if (!res.ok) {
    throw new FactoryApiError(
      `The Factory returned an error response (${res.status}).`,
      res.status,
      "http_error",
    );
  }

  return (await res.json()) as T;
}
