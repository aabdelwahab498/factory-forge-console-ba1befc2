import { IS_CONFIGURED } from "@/api/client";
import { StatusBadge } from "./StatusBadge";

/** Presentation only: never changes requests or supplies Factory data. */
export const DEMO_PRESENTATION = true;

export function DataModeBadge({ className }: { className?: string }) {
  if (DEMO_PRESENTATION)
    return <StatusBadge tone="active" label="Demo mode" className={className} />;
  return IS_CONFIGURED ? (
    <StatusBadge tone="success" label="Live Factory" className={className} />
  ) : (
    <StatusBadge tone="danger" label="Backend not configured" dot={false} className={className} />
  );
}

/**
 * Renders only when no Factory backend URL is configured. The Console never
 * substitutes demo content — it states plainly that no backend is connected.
 */
export function BackendNotice({ context }: { context: string }) {
  // Demo presentation: the shell footer carries the single discreet demo line.
  if (DEMO_PRESENTATION) return null;
  if (IS_CONFIGURED) return null;
  return (
    <p className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
      No Factory backend is configured, so {context} cannot be loaded. Set VITE_FACTORY_API_URL to
      the Universal AI Software Factory API.
    </p>
  );
}
