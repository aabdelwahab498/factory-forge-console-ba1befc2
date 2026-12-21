import { FactoryApiError } from "@/api/client";

/**
 * True only when the Factory could not be reached or failed on its side.
 * A request the Factory answered and rejected (4xx) is real and never demo.
 */
export function isConnectionFailure(error: unknown): boolean {
  return error instanceof FactoryApiError && (error.status === 0 || error.status >= 500);
}
