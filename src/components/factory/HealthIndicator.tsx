import { cn } from "@/lib/utils";
import type { ComponentStatus } from "@/types/factory";
import { DEMO_PRESENTATION } from "./DataModeBadge";

const tone: Record<ComponentStatus, string> = {
  operational: "text-success",
  degraded: "text-warning",
  down: "text-destructive",
  unknown: "text-muted-foreground",
};

const label: Record<ComponentStatus, string> = {
  operational: "Operational",
  degraded: "Degraded",
  down: "Down",
  unknown: "Awaiting status",
};

export function HealthIndicator({
  status,
  text,
  className,
}: {
  status: ComponentStatus;
  text?: string | undefined;
  className?: string;
}) {
  if (DEMO_PRESENTATION)
    return (
      <span className={cn("inline-flex items-center gap-2 text-xs text-primary", className)}>
        <span aria-hidden="true" className="size-2 rounded-full bg-current" />
        {text !== "" && <span className="font-medium">Demo mode</span>}
      </span>
    );
  return (
    <span className={cn("inline-flex items-center gap-2 text-xs", tone[status], className)}>
      <span
        aria-hidden="true"
        className={cn("size-2 rounded-full bg-current", status === "operational" && "pulse-dot")}
      />
      <span className="font-medium">{text ?? label[status]}</span>
    </span>
  );
}
