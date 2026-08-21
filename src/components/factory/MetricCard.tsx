import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export function MetricCard({
  label,
  value,
  hint,
  icon,
  loading,
  emphasis,
  className,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  loading?: boolean;
  emphasis?: "default" | "primary";
  className?: string;
}) {
  return (
    <div className={cn("panel p-4 transition-colors hover:border-border-strong", className)}>
      <div className="flex items-start justify-between gap-3">
        <span className="mono-label">{label}</span>
        {icon && <span className="text-muted-foreground">{icon}</span>}
      </div>
      {loading ? (
        <Skeleton className="mt-3 h-7 w-24" />
      ) : (
        <div
          className={cn(
            "mt-2 text-2xl leading-tight font-semibold tracking-tight",
            emphasis === "primary" && "text-primary",
          )}
        >
          {value}
        </div>
      )}
      {hint && <div className="mt-1.5 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}
