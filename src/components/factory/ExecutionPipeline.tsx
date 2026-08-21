import { Check, Circle, CircleDot, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDuration } from "@/lib/format";
import type { PipelineStep, PipelineStepState } from "@/types/factory";

const stepTone: Record<PipelineStepState, string> = {
  pending: "border-border bg-surface text-muted-foreground",
  running: "border-primary/50 bg-primary/10 text-primary",
  completed: "border-success/40 bg-success/10 text-success",
  warning: "border-warning/40 bg-warning/10 text-warning",
  failed: "border-destructive/40 bg-destructive/10 text-destructive",
  skipped: "border-border bg-surface text-muted-foreground",
};

function StepIcon({ state }: { state: PipelineStepState }) {
  const cls = "size-3.5";
  if (state === "completed") return <Check className={cls} aria-hidden="true" />;
  if (state === "running") return <CircleDot className={cn(cls, "pulse-dot")} aria-hidden="true" />;
  if (state === "warning") return <TriangleAlert className={cls} aria-hidden="true" />;
  if (state === "failed") return <X className={cls} aria-hidden="true" />;
  return <Circle className={cls} aria-hidden="true" />;
}

export function ExecutionPipeline({
  steps,
  className,
}: {
  steps: PipelineStep[];
  className?: string;
}) {
  return (
    <ol className={cn("grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4", className)}>
      {steps.map((step) => (
        <li key={step.id} className="flex min-w-0 items-center">
          <div
            className={cn(
              "flex w-full min-w-0 items-center gap-2.5 rounded-md border px-2.5 py-2.5 transition-colors duration-300",
              stepTone[step.state],
            )}
            aria-current={step.state === "running" ? "step" : undefined}
          >
            <StepIcon state={step.state} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-medium text-foreground">{step.name}</div>
              <div className="mono-label mt-0.5">
                {step.state === "completed" && step.durationMs != null
                  ? formatDuration(step.durationMs)
                  : step.state}
              </div>
            </div>
          </div>
                      />
          )}
        </li>
      ))}
    </ol>
  );
}
