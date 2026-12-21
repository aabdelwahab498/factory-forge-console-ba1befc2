import { cn } from "@/lib/utils";
import { isConnectionFailure } from "@/lib/demo-fallback";
import { DEMO_PRESENTATION } from "./DataModeBadge";

export const DEMO_NOTE = "Interactive demo — live backend not connected in this preview.";

/** Sample values, shown only with a visible Demo tag when no Factory answers. */
export const DEMO_SNAPSHOT = {
  projects: 12,
  agentRoles: 7,
  pendingApprovals: 2,
  averageQuality: 94,
};
export const DEMO_QUALITY = { passed: 48, warnings: 5, failed: 1, validationRate: 96 };
export const DEMO_COMPONENTS = [
  "Control plane",
  "Agent runtime",
  "Quality gates",
  "Artifact store",
];

export function isDemoFallback(query: { isError: boolean; error: unknown }): boolean {
  return DEMO_PRESENTATION && query.isError && isConnectionFailure(query.error);
}

export function DemoTag({ className, label = "Demo" }: { className?: string; label?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-primary/35 bg-primary/10 px-2 py-0.5 font-mono text-[9px] font-medium uppercase tracking-wider text-primary",
        className,
      )}
    >
      {label}
    </span>
  );
}
