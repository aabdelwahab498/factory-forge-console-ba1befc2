import type { ReactNode } from "react";
import { AlertTriangle, Inbox, PlugZap, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FactoryApiError } from "@/api/client";
import { cn } from "@/lib/utils";
import { DEMO_PRESENTATION } from "./DataModeBadge";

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
      <div className="factory-orb mb-2 grid size-20 place-items-center rounded-3xl text-primary">
        {icon ?? <Inbox className="size-9" aria-hidden="true" />}
      </div>
      <div>
        <h3 className="text-xl font-medium">{title}</h3>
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
  const apiError = error instanceof FactoryApiError ? error : null;
  const code = apiError?.status === 422 ? "validation_error" : (apiError?.code ?? "unknown_error");
  const notConfigured = code === "not_configured";

  if (DEMO_PRESENTATION && apiError && (apiError.status === 0 || apiError.status >= 500)) {
    return (
      <EmptyState
        title="Demo mode"
        description="This section fills in once a live Factory is connected. Sample figures are on the Overview, and Generate plays a simulated production run."
      />
    );
  }

  const HEADINGS: Record<string, string> = {
    not_configured: "Factory backend not configured",
    unreachable: "Factory backend unavailable",
    timeout: "Factory backend timed out",
    server_error: "Factory backend error",
    request_error: "Factory request rejected",
    validation_error: "Factory rejected the request payload",
    invalid_response: "Unexpected Factory response",
  };
  const MESSAGES: Record<string, string> = {
    not_configured:
      "No Factory backend URL is configured for this Console, so no data can be shown.",
    unreachable:
      "The Console could not reach the Universal AI Software Factory. Check the backend connection and try again.",
    timeout:
      "The Factory backend accepted the request but did not respond in time. Nothing is shown in its place.",
    server_error: `The Factory backend failed while handling this request (HTTP ${apiError?.status ?? 500}).`,
    request_error: `The Factory backend rejected this request (HTTP ${apiError?.status ?? 400}).`,
    validation_error: `The Factory backend rejected the request payload (HTTP 422).`,
    invalid_response:
      "The Factory backend returned a response the Console could not parse. Nothing is shown in its place.",
  };

  const heading = title ?? HEADINGS[code] ?? "Factory request failed";
  // 4xx/422: always show the backend's own validation message verbatim.
  const message =
    (apiError && code !== "not_configured" && code !== "unreachable" && apiError.message) ||
    MESSAGES[code] ||
    "The Factory backend returned an error while handling this request. Nothing is shown in its place.";

  return (
    <div
      role="alert"
      className="panel grid gap-4 border-destructive/20 px-5 py-7 text-center sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center sm:text-left"
    >
      <div className="mx-auto grid size-12 place-items-center rounded-xl border border-destructive/30 bg-destructive/10 text-destructive">
        {notConfigured ? (
          <PlugZap className="size-5" aria-hidden="true" />
        ) : (
          <AlertTriangle className="size-5" aria-hidden="true" />
        )}
      </div>
      <div>
        <h3 className="text-base font-medium">{heading}</h3>
        <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted-foreground">{message}</p>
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
