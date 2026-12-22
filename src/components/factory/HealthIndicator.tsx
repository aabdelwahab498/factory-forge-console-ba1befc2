import { cn } from "@/lib/utils";
import type { ComponentStatus } from "@/types/factory";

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
  return (
    <span className={cn("inline-flex items-center gap-2 text-xs", tone[status], className)}>
      <span
        aria-hidden="true"
        className={cn("size-2 rounded-full bg-current", status === "operational" && "pulse-dot")}
      />
      {text !== "" && <span className="font-medium">{text ?? label[status]}</span>}
    </span>
  );
}
