import { describe, expect, it } from "vitest";
import { FactoryApiError } from "@/api/client";
import { isConnectionFailure } from "./demo-fallback";

describe("isConnectionFailure", () => {
  it("treats a missing or unreachable Factory as demo-eligible", () => {
    expect(isConnectionFailure(new FactoryApiError("x", 0, "not_configured"))).toBe(true);
    expect(isConnectionFailure(new FactoryApiError("x", 0, "unreachable"))).toBe(true);
    expect(isConnectionFailure(new FactoryApiError("x", 503, "server_error"))).toBe(true);
  });
  it("never hides a real Factory rejection behind demo content", () => {
    expect(isConnectionFailure(new FactoryApiError("bad", 422, "request_error"))).toBe(false);
    expect(isConnectionFailure(new FactoryApiError("missing", 404, "request_error"))).toBe(false);
    expect(isConnectionFailure(new Error("other"))).toBe(false);
  });
});
