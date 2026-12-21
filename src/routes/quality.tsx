import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/factory/PageHeader";
import { BackendNotice } from "@/components/factory/DataModeBadge";
import { QualityGate } from "@/components/factory/QualityGate";
import { MetricCard } from "@/components/factory/MetricCard";
import { TelemetryBars } from "@/components/factory/TelemetryBars";
import { ErrorState } from "@/components/factory/States";
import { Skeleton } from "@/components/ui/skeleton";
import { useQualityOverview } from "@/hooks/use-factory";

export const Route = createFileRoute("/quality")({
  head: () => ({
    meta: [
      { title: "Quality Center · Factory Console" },
      {
        name: "description",
        content:
          "Quality gate results for the Universal AI Software Factory: architecture, code, security, tests, contracts and generation checks.",
      },
      { property: "og:title", content: "Quality Center · Factory Console" },
      {
        property: "og:description",
        content: "Every Factory quality gate category with per-check evidence and timestamps.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: QualityPage,
});

function QualityPage() {
  const quality = useQualityOverview();

  return (
    <>
      <PageHeader
        title="Quality Center"
        description="The Factory proves the quality of everything it generates. Unknown results are never shown as passing."
      />
      <BackendNotice context="this quality report" />

      {quality.isPending ? (
        <Skeleton className="h-24 rounded-lg" />
      ) : quality.isError || !quality.data ? (
        <ErrorState error={quality.error} onRetry={() => void quality.refetch()} />
      ) : (
        <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Passed" value={quality.data.passed} />
            <MetricCard label="Failed" value={quality.data.failed} />
            <MetricCard label="Warnings" value={quality.data.warnings} />
            <MetricCard
              label="Validation rate"
              value={
                quality.data.validationRate != null
                  ? `${quality.data.validationRate}%`
                  : "Not available"
              }
              emphasis="primary"
            />
          </section>
          <TelemetryBars
            title="Quality checkpoint results"
            rows={[
              { label: "Passed", value: quality.data.passed },
              { label: "Failed", value: quality.data.failed },
              { label: "Warnings", value: quality.data.warnings },
            ]}
          />
          <QualityGate report={quality.data} />
        </>
      )}
    </>
  );
}
