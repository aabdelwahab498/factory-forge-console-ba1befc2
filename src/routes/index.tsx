import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, Boxes, CheckCircle2, FolderGit2, ShieldCheck } from "lucide-react";
import { MetricCard } from "@/components/factory/MetricCard";
import { PageHeader } from "@/components/factory/PageHeader";
import { ExecutionTable } from "@/components/factory/ExecutionTable";
import { HealthIndicator } from "@/components/factory/HealthIndicator";
import { BackendNotice } from "@/components/factory/DataModeBadge";
import { CardsSkeleton, ErrorState, TableSkeleton } from "@/components/factory/States";
import { Button } from "@/components/ui/button";
import { QualityBadge } from "@/components/factory/StatusBadge";
import {
  useActivity,
  useExecutions,
  useFactoryHealth,
  useDashboardSummary,
  useQualityOverview,
} from "@/hooks/use-factory";
import { formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Factory Overview · Universal AI Software Factory Console" },
      {
        name: "description",
        content:
          "Operational overview of the Universal AI Software Factory: runtime health, running executions, project state and quality gate results.",
      },
      { property: "og:title", content: "Factory Overview · Factory Console" },
      {
        property: "og:description",
        content: "Monitor Factory health, executions and quality gates from one control plane.",
      },
    ],
  }),
  component: OverviewPage,
});

function OverviewPage() {
  const health = useFactoryHealth();
  const summary = useDashboardSummary();
  const executions = useExecutions();
  const quality = useQualityOverview();
  const activity = useActivity();

  return (
    <>
      <PageHeader
        title="Factory Overview"
        description="Health, throughput and quality of the Universal AI Software Factory."
        actions={
          <Button asChild size="sm">
            <Link to="/generation">New generation</Link>
          </Button>
        }
      />
      <BackendNotice context="this overview" />

      {summary.isError ? (
        <ErrorState error={summary.error} onRetry={() => void summary.refetch()} />
      ) : (
        <section
          aria-label="Factory key metrics"
          className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"
        >
          <MetricCard
            label="Factory status"
            loading={summary.isPending && health.isPending}
            value={
              health.isError ? (
                <span className="text-destructive text-lg">Unreachable</span>
              ) : (
                <span className="capitalize">
                  {summary.data?.systemStatus ?? health.data?.status ?? "unknown"}
                </span>
              )
            }
            hint={health.data?.environment ? `Environment · ${health.data.environment}` : undefined}
            icon={<ShieldCheck className="size-4" />}
          />
          <MetricCard
            label="Projects"
            loading={summary.isPending}
            value={summary.data?.totalProjects ?? "Not available"}
            icon={<FolderGit2 className="size-4" />}
          />
          <MetricCard
            label="Agent roles"
            loading={summary.isPending}
            value={summary.data?.agentRoles ?? "Not available"}
            emphasis="primary"
            icon={<Activity className="size-4" />}
          />
          <MetricCard
            label="Pending approvals"
            loading={summary.isPending}
            value={summary.data?.pendingApprovals ?? "Not available"}
            icon={<CheckCircle2 className="size-4" />}
          />
          <MetricCard
            label="Average quality"
            loading={summary.isPending}
            value={
              summary.data?.averageQuality != null
                ? `${summary.data.averageQuality}%`
                : "Not available"
            }
            hint="Reported by the Factory"
            icon={<Boxes className="size-4" />}
          />
        </section>
      )}

      <section aria-labelledby="recent-executions" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 id="recent-executions" className="text-sm font-semibold">
            Recent executions
          </h2>
          <Link to="/executions" className="text-xs text-primary hover:underline">
            View all
          </Link>
        </div>
        {executions.isPending ? (
          <TableSkeleton />
        ) : executions.isError ? (
          <ErrorState error={executions.error} onRetry={() => void executions.refetch()} />
        ) : (
          <ExecutionTable executions={(executions.data ?? []).slice(0, 5)} />
        )}
      </section>

      <div className="grid gap-4 xl:grid-cols-3">
        <section aria-labelledby="activity-feed" className="panel p-4 xl:col-span-1">
          <h2 id="activity-feed" className="mono-label">
            Execution activity
          </h2>
          {activity.isPending ? (
            <div className="mt-3">
              <CardsSkeleton count={1} />
            </div>
          ) : activity.isError ? (
            <p className="mt-3 text-sm text-muted-foreground">Activity feed unavailable.</p>
          ) : (
            <ol className="mt-3 space-y-3">
              {(activity.data ?? []).map((ev) => (
                <li key={ev.id} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-1.5 size-1.5 shrink-0 rounded-full",
                      ev.status === "success" && "bg-success",
                      ev.status === "running" && "bg-primary pulse-dot",
                      ev.status === "warning" && "bg-warning",
                      ev.status === "error" && "bg-destructive",
                      ev.status === "idle" && "bg-muted-foreground",
                    )}
                  />
                  <div className="min-w-0">
                    <p className="text-sm leading-snug">{ev.message}</p>
                    <p className="mono-label mt-0.5">{formatRelative(ev.ts)}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section aria-labelledby="quality-overview" className="panel p-4">
          <div className="flex items-center justify-between">
            <h2 id="quality-overview" className="mono-label">
              Quality overview
            </h2>
            {quality.data && <QualityBadge status={quality.data.overall} />}
          </div>
          {quality.isError ? (
            <p className="mt-3 text-sm text-muted-foreground">Quality data not available.</p>
          ) : (
            <dl className="mt-4 grid grid-cols-2 gap-3">
              <Stat label="Passed" value={quality.data?.passed} tone="text-success" />
              <Stat label="Failed" value={quality.data?.failed} tone="text-destructive" />
              <Stat label="Warnings" value={quality.data?.warnings} tone="text-warning" />
              <Stat
                label="Validation rate"
                value={
                  quality.data?.validationRate != null
                    ? `${quality.data.validationRate}%`
                    : undefined
                }
              />
            </dl>
          )}
          <Link to="/quality" className="mt-4 inline-block text-xs text-primary hover:underline">
            Open Quality Center
          </Link>
        </section>

        <section aria-labelledby="factory-health" className="panel p-4">
          <h2 id="factory-health" className="mono-label">
            Factory health
          </h2>
          {health.isError ? (
            <p className="mt-3 text-sm text-muted-foreground">
              The Factory Control Plane could not be reached.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {(health.data?.components ?? []).map((c) => (
                <li key={c.id} className="flex items-center justify-between py-2.5 text-sm">
                  <span>{c.name}</span>
                  <HealthIndicator status={c.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number | string | undefined;
  tone?: string;
}) {
  return (
    <div className="rounded-md border border-border bg-surface-raised p-3">
      <dt className="mono-label">{label}</dt>
      <dd className={cn("mt-1 text-lg font-semibold", tone)}>{value ?? "Not available"}</dd>
    </div>
  );
}
