import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/factory/PageHeader";
import { BackendNotice } from "@/components/factory/DataModeBadge";
import { QualityBadge } from "@/components/factory/StatusBadge";
import { ErrorState, TableSkeleton } from "@/components/factory/States";
import { useQualityOverview } from "@/hooks/use-factory";
import { formatTime } from "@/lib/format";

export const Route = createFileRoute("/validation")({
  head: () => ({
    meta: [
      { title: "Validation · Factory Console" },
      {
        name: "description",
        content:
          "Flat view of every validation check the Universal AI Software Factory executed, with status, message and evidence.",
      },
      { property: "og:title", content: "Validation · Factory Console" },
      {
        property: "og:description",
        content: "Individual Factory validation checks with evidence and timestamps.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ValidationPage,
});

function ValidationPage() {
  const quality = useQualityOverview();
  const checks = (quality.data?.categories ?? []).flatMap((c) =>
    c.checks.map((check) => ({ ...check, category: c.name })),
  );

  return (
    <>
      <PageHeader
        title="Validation"
        description="Every individual check reported by the Factory quality engine."
      />
      <BackendNotice context="these validation checks" />

      {quality.isPending ? (
        <TableSkeleton rows={6} cols={5} />
      ) : quality.isError ? (
        <ErrorState error={quality.error} onRetry={() => void quality.refetch()} />
      ) : (
        <ul className="panel divide-y divide-border">
          {checks.map((check) => (
            <li key={`${check.category}-${check.id}`} className="px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="mono-label">{check.category}</span>
                  <p className="text-sm font-medium">{check.name}</p>
                </div>
                <QualityBadge status={check.status} />
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{check.message}</p>
              <div className="mono-label mt-1.5 flex flex-wrap gap-3">
                <span>{check.timestamp ? formatTime(check.timestamp) : "no timestamp"}</span>
                {check.evidence && <span>evidence · {check.evidence}</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
