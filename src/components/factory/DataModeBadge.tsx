import { IS_CONFIGURED } from "@/api/client";
import { StatusBadge } from "./StatusBadge";

export function DataModeBadge({ className }: { className?: string }) {
  return IS_CONFIGURED ? (
    <StatusBadge tone="success" label="Live Factory" className={className} />
  ) : (
    <StatusBadge tone="neutral" label="Backend not configured" dot={false} className={className} />
  );
}

/** Renders only when no Factory backend URL is configured. */
export function BackendNotice({ context }: { context: string }) {
  if (IS_CONFIGURED) return null;
  return (
    <p className="rounded-md border border-border bg-surface px-3 py-2 text-xs text-muted-foreground">
      No Factory backend is configured, so {context} cannot be loaded. Set VITE_FACTORY_API_URL to
      the Universal AI Software Factory API.
    </p>
  );
}
