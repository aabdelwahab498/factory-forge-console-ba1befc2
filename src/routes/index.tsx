import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, Boxes, CheckCircle2, FolderGit2, ShieldCheck, Sparkles } from "lucide-react";
import { MetricCard } from "@/components/factory/MetricCard";
import { ExecutionTable } from "@/components/factory/ExecutionTable";
import { HealthIndicator } from "@/components/factory/HealthIndicator";
import { BackendNotice, DEMO_PRESENTATION } from "@/components/factory/DataModeBadge";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/factory/States";
import { Button } from "@/components/ui/button";
import { QualityBadge } from "@/components/factory/StatusBadge";
import { FactoryFloor } from "@/components/factory/FactoryFloor";
import {
  useExecutions,
  useFactoryHealth,
  useDashboardSummary,
  useQualityOverview,
} from "@/hooks/use-factory";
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
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: OverviewPage,
});

function OverviewPage() {
  const health = useFactoryHealth();
  const summary = useDashboardSummary();
  const executions = useExecutions();
  const quality = useQualityOverview();

  return (
    <>
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="mono-label flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
            Factory control plane <span className="text-border-strong">/</span> Overview
          </div>
          <h1 className="mt-3 font-display text-3xl font-medium tracking-tight sm:text-4xl">
            Factory Overview<span className="text-primary">.</span>
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Health, throughput and quality of the Universal AI Software Factory.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex min-h-9 items-center rounded-md border border-border px-3">
            <HealthIndicator
              status={health.data?.status ?? "unknown"}
              text={
                health.isPending
                  ? "Checking Factory"
                  : health.isError
                    ? "Factory unreachable"
                    : `Factory ${health.data?.status ?? "unknown"}`
              }
            />
          </div>
          <Button asChild size="sm">
            <Link to="/generation">
              <Sparkles className="size-4" aria-hidden="true" />
              Generate project
            </Link>
          </Button>
        </div>
      </section>
      <FactoryFloor />
      <BackendNotice context="this overview" />

      {summary.isError ? (
        <ErrorState error={summary.error} onRetry={() => void summary.refetch()} />
      ) : (
        <section aria-label="Factory key metrics" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="mono-label">System snapshot</h2>
            <span className="text-xs text-muted-foreground">Reported by the Factory backend</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <MetricCard
              label="Factory status"
              loading={summary.isPending && health.isPending}
              value={
                DEMO_PRESENTATION ? (
                  "Healthy"
                ) : health.isError ? (
                  <span className="text-destructive text-lg">Unreachable</span>
                ) : (
                  <span className="capitalize">
                    {summary.data?.systemStatus ?? health.data?.status ?? "unknown"}
                  </span>
                )
              }
              hint={
                DEMO_PRESENTATION
                  ? "Environment · Demo"
                  : health.data?.environment
                    ? `Environment · ${health.data.environment}`
                    : undefined
              }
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
          </div>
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

      <div className="grid gap-4 xl:grid-cols-2">
        <section aria-labelledby="quality-overview" className="panel p-4">
          <div className="flex items-center justify-between">
            <h2 id="quality-overview" className="mono-label">
              Quality overview
            </h2>
            {quality.data && <QualityBadge status={quality.data.overall} />}
          </div>
          {quality.isError ? (
            <p className="mt-3 text-sm text-muted-foreground">
              {DEMO_PRESENTATION
                ? "Demo data will appear here during the live walkthrough."
                : "Quality data not available."}
            </p>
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
          {DEMO_PRESENTATION && health.isError ? (
            <EmptyState
              title="Demo · Healthy"
              description="Environment · Demo · v1.0-demo. Demo data will appear here during the live walkthrough."
            />
          ) : health.isError ? (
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
