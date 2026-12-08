import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/factory/PageHeader";
import { BackendNotice } from "@/components/factory/DataModeBadge";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/factory/States";
import { StatusBadge, type BadgeTone } from "@/components/factory/StatusBadge";
import { useSecurityLogs } from "@/hooks/use-factory";
import { formatRelative } from "@/lib/format";
import type { SecurityLogEntry } from "@/types/factory";

export const Route = createFileRoute("/security")({
  head: () => ({
    meta: [
      { title: "Security · Factory Console" },
      {
        name: "description",
        content:
          "Security and audit events produced by the Factory security engine during generation and delivery.",
      },
      { property: "og:title", content: "Security · Factory Console" },
      {
        property: "og:description",
        content: "Audit trail of the Factory's security engine — never fabricated in the Console.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SecurityPage,
});

const tone: Record<SecurityLogEntry["severity"], BadgeTone> = {
  info: "info",
  low: "neutral",
  medium: "warning",
  high: "danger",
  critical: "danger",
  unknown: "neutral",
};

function SecurityPage() {
  const logs = useSecurityLogs();

  return (
    <>
      <PageHeader
        title="Security"
        description="Every event here was reported by the Factory security engine."
      />
      <BackendNotice context="these security events" />

      {logs.isPending ? (
        <TableSkeleton rows={6} cols={4} />
      ) : logs.isError ? (
        <ErrorState error={logs.error} onRetry={() => void logs.refetch()} />
      ) : logs.data.length === 0 ? (
        <EmptyState title="No security events" description="The Factory reported no events." />
      ) : (
        <ul className="panel divide-y divide-border">
          {logs.data.map((entry) => (
            <li key={entry.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <StatusBadge tone={tone[entry.severity]} label={entry.severity} />
              <span className="mono-label w-28 shrink-0">{entry.category}</span>
              <span className="min-w-60 flex-1 text-sm">{entry.message}</span>
              <span className="mono-label">{entry.actor ?? "system"}</span>
              <span className="text-xs text-muted-foreground">{formatRelative(entry.ts)}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
