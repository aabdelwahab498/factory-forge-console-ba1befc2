import { createServerFn } from "@tanstack/react-start";
import { executionSummaryInput } from "./execution-summary";

export const summarizeExecution = createServerFn({ method: "POST" })
  .inputValidator(executionSummaryInput)
  .handler(async ({ data }) => {
    const { generateExecutionSummary } = await import("./execution-summary.server");
    return generateExecutionSummary(data.snapshot);
  });