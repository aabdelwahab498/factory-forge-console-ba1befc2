import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  Boxes,
  CheckCircle2,
  FolderGit2,
  Globe2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { MetricCard } from "@/components/factory/MetricCard";
import { ExecutionTable } from "@/components/factory/ExecutionTable";
import { HealthIndicator } from "@/components/factory/HealthIndicator";
import { DEMO_PRESENTATION } from "@/components/factory/DataModeBadge";
import {
  DEMO_COMPONENTS,
  DEMO_QUALITY,
  DEMO_SNAPSHOT,
  DemoTag,
  isDemoFallback,
} from "@/components/factory/demo";
import { ErrorState, TableSkeleton } from "@/components/factory/States";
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

  const demoSummary = isDemoFallback(summary);
  const demoQuality = isDemoFallback(quality);
  const demoHealth = isDemoFallback(health);
  const snapshot = summary.data;
  const qualityData = quality.data ?? (demoQuality ? DEMO_QUALITY : undefined);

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
              text={health.isPending ? "Checking Factory" : undefined}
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

      {summary.isError && !demoSummary ? (
        <ErrorState error={summary.error} onRetry={() => void summary.refetch()} />
      ) : (
        <section aria-label="Factory key metrics" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="mono-label">System snapshot</h2>
            <span className="text-xs text-muted-foreground">
              {demoSummary ? "Sample values · Demo data" : "Reported by the Factory backend"}
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <MetricCard
              label="Factory status"
              demo={DEMO_PRESENTATION}
              loading={summary.isPending && health.isPending}
              value={
                DEMO_PRESENTATION ? (
                  "Healthy"
                ) : (
                  <span className="capitalize">
                    {snapshot?.systemStatus ?? health.data?.status ?? "—"}
                  </span>
                )
              }
              hint={DEMO_PRESENTATION ? "Demo mode · v1.0-demo" : undefined}
              icon={<ShieldCheck className="size-4" />}
            />
            <MetricCard
              label="Environment"
              demo={DEMO_PRESENTATION}
              loading={summary.isPending && health.isPending}
              value={DEMO_PRESENTATION ? "Demo" : (health.data?.environment ?? "—")}
              hint={DEMO_PRESENTATION ? "Preview workspace" : undefined}
              icon={<Globe2 className="size-4" />}
            />
            <MetricCard
              label="Projects"
              demo={demoSummary}
              loading={summary.isPending}
              value={snapshot?.totalProjects ?? (demoSummary ? DEMO_SNAPSHOT.projects : "—")}
              hint="In the Factory workspace"
              icon={<FolderGit2 className="size-4" />}
            />
            <MetricCard
              label="Agent roles"
              demo={demoSummary}
              loading={summary.isPending}
              value={snapshot?.agentRoles ?? (demoSummary ? DEMO_SNAPSHOT.agentRoles : "—")}
              hint="One per production station"
              emphasis="primary"
              icon={<Activity className="size-4" />}
            />
            <MetricCard
              label="Pending approvals"
              demo={demoSummary}
              loading={summary.isPending}
              value={
                snapshot?.pendingApprovals ?? (demoSummary ? DEMO_SNAPSHOT.pendingApprovals : "—")
              }
              hint="Awaiting a human decision"
              icon={<CheckCircle2 className="size-4" />}
            />
            <MetricCard
              label="Average quality"
              demo={demoSummary}
              loading={summary.isPending}
              value={
                snapshot?.averageQuality != null
                  ? `${snapshot.averageQuality}%`
                  : demoSummary
                    ? `${DEMO_SNAPSHOT.averageQuality}%`
                    : "—"
              }
              hint="Across quality checkpoints"
              icon={<Boxes className="size-4" />}
            />
          </div>
        </section>
      )}

      <section aria-labelledby="recent-executions" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 id="recent-executions" className="mono-label">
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
        <section aria-labelledby="quality-overview" className="panel p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 id="quality-overview" className="mono-label">
              Quality overview
            </h2>
            {demoQuality ? (
              <DemoTag label="Demo data" />
            ) : (
              quality.data && <QualityBadge status={quality.data.overall} />
            )}
          </div>
          {quality.isError && !demoQuality ? (
            <div className="mt-4">
              <ErrorState error={quality.error} onRetry={() => void quality.refetch()} />
            </div>
          ) : (
            <div className="mt-5 grid items-center gap-5 sm:grid-cols-[auto_minmax(0,1fr)]">
              <ValidationRing rate={qualityData?.validationRate ?? null} />
              <dl className="grid grid-cols-3 gap-2">
                <Stat label="Passed" value={qualityData?.passed} tone="text-success" />
                <Stat label="Warnings" value={qualityData?.warnings} tone="text-warning" />
                <Stat label="Failed" value={qualityData?.failed} tone="text-destructive" />
              </dl>
            </div>
          )}
          <Link to="/quality" className="mt-5 inline-block text-xs text-primary hover:underline">
            Open Quality Center
          </Link>
        </section>

        <section aria-labelledby="factory-health" className="panel p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 id="factory-health" className="mono-label">
              Factory health
            </h2>
            {demoHealth && <DemoTag label="Demo data" />}
          </div>
          {demoHealth ? (
            <ul className="mt-3 divide-y divide-border">
              {DEMO_COMPONENTS.map((name) => (
                <li key={name} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="min-w-0 truncate">{name}</span>
                  <span className="inline-flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                    <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
                    Sample · healthy
                  </span>
                </li>
              ))}
            </ul>
          ) : health.isError ? (
            <div className="mt-4">
              <ErrorState error={health.error} onRetry={() => void health.refetch()} />
            </div>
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

const RING = 2 * Math.PI * 34;

function ValidationRing({ rate }: { rate: number | null }) {
  const filled = rate == null ? 0 : (Math.min(100, Math.max(0, rate)) / 100) * RING;
  return (
    <div className="relative mx-auto size-28 shrink-0">
      <svg viewBox="0 0 80 80" className="size-28 -rotate-90" aria-hidden="true">
        <circle cx="40" cy="40" r="34" fill="none" strokeWidth="7" className="stroke-muted" />
        <circle
          cx="40"
          cy="40"
          r="34"
          fill="none"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${RING}`}
          className="stroke-primary"
        />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span className="font-display text-2xl font-medium">{rate == null ? "—" : `${rate}%`}</span>
        <span className="mono-label text-[9px]">Validation</span>
      </div>
    </div>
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
    <div className="min-w-0 rounded-xl border border-border bg-surface-raised p-3">
      <dt className="mono-label truncate text-[9px]">{label}</dt>
      <dd className={cn("mt-1 font-display text-2xl font-medium", tone)}>{value ?? "—"}</dd>
    </div>
  );
}
