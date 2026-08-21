import type { ReactNode } from "react";
import { AlertTriangle, Inbox, PlugZap, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FactoryApiError } from "@/api/client";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="panel flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <div className="rounded-md border border-border bg-muted p-2.5 text-muted-foreground">
        {icon ?? <Inbox className="size-5" aria-hidden="true" />}
      </div>
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        {description && (
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

/** Never renders raw stack traces — only a mapped, human-readable message. */
export function ErrorState({
  error,
  onRetry,
  title,
}: {
  error: unknown;
  onRetry?: () => void;
  title?: string;
}) {
  const notConfigured = error instanceof FactoryApiError && error.code === "not_configured";
  const unreachable = error instanceof FactoryApiError && error.code === "unreachable";
  const heading =
    title ??
    (notConfigured
      ? "Factory backend not configured"
      : unreachable
        ? "Factory backend unavailable"
        : "Factory request failed");
  const message = notConfigured
    ? "No Factory backend URL is configured for this Console, so no data can be shown."
    : unreachable
      ? "The Console could not reach the Universal AI Software Factory. Check the backend connection and try again."
      : "The Factory backend returned an error while handling this request. Nothing is shown in its place.";

  return (
    <div
      role="alert"
      className="panel flex flex-col items-center justify-center gap-3 px-6 py-12 text-center"
    >
      <div className="rounded-md border border-destructive/30 bg-destructive/10 p-2.5 text-destructive">
        {notConfigured ? (
          <PlugZap className="size-5" aria-hidden="true" />
        ) : (
          <AlertTriangle className="size-5" aria-hidden="true" />
        )}
      </div>
      <div>
        <h3 className="text-sm font-semibold">{heading}</h3>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{message}</p>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw className="size-3.5" aria-hidden="true" />
          Retry
        </Button>
      )}
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 6 }: { rows?: number; cols?: number }) {
  return (
    <div className="panel divide-y divide-border" aria-busy="true" aria-live="polite">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex items-center gap-4 px-4 py-3">
          {Array.from({ length: cols }).map((__, c) => (
            <Skeleton key={c} className={cn("h-4 flex-1", c === 0 && "max-w-40")} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function CardsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className="h-40 rounded-lg" />
      ))}
    </div>
  );
}
