/**
 * Single API client for the Universal AI Software Factory backend.
 * There is exactly one source of truth: the real Factory REST API.
 * No mock or fallback data is ever produced here.
 */

/** Live Factory backend, used when the build has no VITE_FACTORY_API_URL. */
const DEFAULT_FACTORY_API_URL = "https://factory-api.nextnext-gen.com";

/** Backend base URL: VITE_FACTORY_API_URL when set, otherwise the live Factory. */
export const FACTORY_API_URL: string = (
  (import.meta.env["VITE_FACTORY_API_URL"] as string | undefined) || DEFAULT_FACTORY_API_URL
).replace(/\/$/, "");

/** Every Factory REST route is served under this prefix by the existing backend. */
export const API_PREFIX = "/api";

/** True when a Factory backend URL is configured for this Console. */
export const IS_CONFIGURED = FACTORY_API_URL.length > 0;

/** Request timeout, so a hanging backend surfaces as an explicit error state. */
export const REQUEST_TIMEOUT_MS = 30_000;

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

export async function factoryFetch<T>(
  path: string,
  init?: RequestInit,
  prefix: string = API_PREFIX,
): Promise<T> {
  if (!IS_CONFIGURED) {
    throw new FactoryApiError(
      "No Factory backend URL is configured for this Console.",
      0,
      "not_configured",
    );
  }

  let res: Response;
  try {
    res = await fetch(`${FACTORY_API_URL}${prefix}${path}`, {
      ...init,
      signal: init?.signal ?? AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: {
        "content-type": "application/json",
        accept: "application/json",
        ...(init?.headers ?? {}),
      },
    });
  } catch (cause) {
    const aborted =
      cause instanceof DOMException &&
      (cause.name === "TimeoutError" || cause.name === "AbortError");
    if (aborted) {
      throw new FactoryApiError(
        `The Factory backend did not respond within ${REQUEST_TIMEOUT_MS / 1000}s.`,
        0,
        "timeout",
      );
    }
    throw new FactoryApiError("The Factory backend could not be reached.", 0, "unreachable");
  }

  if (!res.ok) {
    // Surface the backend's own error message when it sends one.
    let detail = "";
    try {
      const body = (await res.clone().json()) as Record<string, unknown>;
      const value = body["detail"] ?? body["message"] ?? body["error"];
      if (typeof value === "string") {
        detail = value;
      } else if (Array.isArray(value)) {
        // FastAPI 422: [{ loc: [...], msg, type }]
        detail = value
          .map((item) => {
            const entry = item as Record<string, unknown>;
            const loc = Array.isArray(entry["loc"])
              ? (entry["loc"] as unknown[]).filter((p) => p !== "body").join(".")
              : "";
            const msg = typeof entry["msg"] === "string" ? entry["msg"] : JSON.stringify(item);
            return loc ? `${loc}: ${msg}` : msg;
          })
          .join(" · ");
      }
    } catch {
      detail = "";
    }
    throw new FactoryApiError(
      detail || `The Factory backend returned an error response (${res.status}).`,
      res.status,
      res.status >= 500 ? "server_error" : "request_error",
    );
  }

  if (res.status === 204) return undefined as T;

  try {
    return (await res.json()) as T;
  } catch {
    throw new FactoryApiError(
      "The Factory backend returned a response the Console could not parse.",
      res.status,
      "invalid_response",
    );
  }
}
