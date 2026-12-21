import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { DemoTag } from "./demo";

export function MetricCard({
  label,
  value,
  hint,
  icon,
  loading,
  emphasis,
  demo,
  className,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  loading?: boolean;
  emphasis?: "default" | "primary";
  demo?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("panel lift-card metric-orbit p-5 sm:p-6", className)}>
      <div className="flex items-start justify-between gap-3">
        <span className="mono-label flex min-w-0 flex-wrap items-center gap-2">
          {label}
          {demo && <DemoTag />}
        </span>
        {icon && (
          <span className="factory-orb grid size-8 shrink-0 place-items-center rounded-lg text-primary">
            {icon}
          </span>
        )}
      </div>
      {loading ? (
        <Skeleton className="mt-3 h-7 w-24" />
      ) : (
        <div
          className={cn(
            "mt-4 break-words font-display text-3xl leading-tight font-medium tracking-tight",
            emphasis === "primary" && "text-primary",
          )}
        >
          {value}
        </div>
      )}
      {hint && <div className="mt-3 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}
