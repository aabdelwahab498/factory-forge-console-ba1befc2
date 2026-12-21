import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/factory/PageHeader";
import { BackendNotice } from "@/components/factory/DataModeBadge";
import { MetricCard } from "@/components/factory/MetricCard";
import { TelemetryBars } from "@/components/factory/TelemetryBars";
import { EmptyState, ErrorState } from "@/components/factory/States";
import { StatusBadge } from "@/components/factory/StatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { useSla } from "@/hooks/use-factory";

export const Route = createFileRoute("/sla")({
  head: () => ({
    meta: [
      { title: "SLA · Factory Console" },
      {
        name: "description",
        content:
          "Delivery and reliability targets the Factory commits to, with the current measured attainment.",
      },
      { property: "og:title", content: "SLA · Factory Console" },
      {
        property: "og:description",
        content: "Factory service level objectives and their measured attainment.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SlaPage,
});

const pct = (value: number | null) => (value == null ? "Not available" : `${value}%`);

function SlaPage() {
  const sla = useSla();

  return (
    <>
      <PageHeader
        title="Service levels"
        description="Targets and measured attainment reported by the Factory. Unknown values are shown as unknown."
      />
      <BackendNotice context="these service level figures" />

      {sla.isPending ? (
        <Skeleton className="h-28 rounded-lg" />
      ) : sla.isError || !sla.data ? (
        <ErrorState error={sla.error} onRetry={() => void sla.refetch()} />
      ) : (
        <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Tier" value={sla.data.tier ?? "Not available"} />
            <MetricCard label="Uptime target" value={pct(sla.data.uptimeTargetPct)} />
            <MetricCard
              label="Uptime actual"
              value={pct(sla.data.uptimeActualPct)}
              emphasis="primary"
            />
            <MetricCard
              label="Generation target"
              value={
                sla.data.generationTimeTargetMinutes == null
                  ? "Not available"
                  : `${sla.data.generationTimeTargetMinutes} min`
              }
            />
          </section>

          <TelemetryBars
            title="Uptime: measured vs committed"
            rows={[
              {
                label: "Measured uptime",
                value: sla.data.uptimeActualPct,
                display: pct(sla.data.uptimeActualPct),
              },
              {
                label: "Target uptime",
                value: sla.data.uptimeTargetPct,
                display: pct(sla.data.uptimeTargetPct),
              },
            ]}
          />

          <section className="panel grid gap-4 p-4 sm:grid-cols-2">
            <div>
              <div className="mono-label">Support window</div>
              <div className="mt-1 text-sm">{sla.data.supportWindow ?? "Not available"}</div>
            </div>
            <div>
              <div className="mono-label">Response time target</div>
              <div className="mt-1 text-sm">{sla.data.responseTimeTarget ?? "Not available"}</div>
            </div>
          </section>

          <section className="panel">
            <div className="border-b border-border px-4 py-2.5">
              <span className="mono-label">Commitments</span>
            </div>
            {sla.data.commitments.length === 0 ? (
              <EmptyState
                title="No commitments"
                description="The Factory reported no SLA commitments."
              />
            ) : (
              <ul className="divide-y divide-border">
                {sla.data.commitments.map((c) => (
                  <li key={c.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                    <span className="min-w-40 flex-1 text-sm">{c.name}</span>
                    <span className="mono-label">target {c.target}</span>
                    <span className="text-xs text-muted-foreground">
                      actual {c.actual ?? "not available"}
                    </span>
                    <StatusBadge
                      tone={c.met == null ? "neutral" : c.met ? "success" : "danger"}
                      label={c.met == null ? "unknown" : c.met ? "met" : "breached"}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  );
}
