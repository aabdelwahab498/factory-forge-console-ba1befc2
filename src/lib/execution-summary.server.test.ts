import { beforeEach, describe, expect, it, vi } from "vitest";

const mockStream = vi.hoisted(() => vi.fn());
vi.mock("@lovable.dev/ai-gateway", () => ({
  streamResponse: mockStream,
  GatewayError: class extends Error {},
}));
import { generateExecutionSummary } from "./execution-summary.server";

describe("execution summary stream", () => {
  beforeEach(() => mockStream.mockReset());
  it("returns text only after the stream completes", async () => {
    mockStream.mockResolvedValue((async function* () {
      yield { type: "response.output_text.delta", delta: "فشل اختبار واحد." };
      yield { type: "response.completed" };
    })());
    expect(await generateExecutionSummary('{"status":"failed"}')).toEqual({ text: "فشل اختبار واحد.", error: null });
    expect(mockStream.mock.calls[0]?.[0].input).toBe('{"status":"failed"}');
  });
  it("keeps partial text on failure without resending inference", async () => {
    mockStream.mockResolvedValue((async function* () {
      yield { type: "response.output_text.delta", delta: "نتيجة جزئية" };
      throw new Error("connection closed");
    })());
    const result = await generateExecutionSummary("{}");
    expect(result.text).toBe("نتيجة جزئية");
    expect(result.error).not.toBeNull();
    expect(mockStream).toHaveBeenCalledTimes(1);
  });
  it("drains a refusal to completion and shows no invented summary", async () => {
    let drained = false;
    mockStream.mockResolvedValue((async function* () {
      yield { type: "response.refusal.delta", delta: "Refused" };
      yield { type: "response.completed" };
      drained = true;
    })());
    const result = await generateExecutionSummary("{}");
    expect(drained).toBe(true);
    expect(result.text).toBe("");
    expect(result.error).not.toBeNull();
  });
});