import { DATA_SOURCE } from "@/api/client";
import { StatusBadge } from "./StatusBadge";

/** Makes it impossible to mistake development fixtures for live Factory data. */
export function DataModeBadge({ className }: { className?: string }) {
  return DATA_SOURCE === "live" ? (
    <StatusBadge tone="success" label="Live Factory" className={className} />
  ) : (
    <StatusBadge tone="warning" label="Demo data" dot={false} className={className} />
  );
}

export function DemoNotice({ context }: { context: string }) {
  if (DATA_SOURCE === "live") return null;
  return (
    <p className="rounded-md border border-warning/30 bg-warning/5 px-3 py-2 text-xs text-warning">
      Demo data — {context} is rendered from local development fixtures because no Factory Control
      Plane URL is configured. Nothing here reflects a real Factory run.
    </p>
  );
}
