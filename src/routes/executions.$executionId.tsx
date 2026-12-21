import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/factory/PageHeader";
import { BackendNotice } from "@/components/factory/DataModeBadge";
import { ExecutionPipeline } from "@/components/factory/ExecutionPipeline";
import { ExecutionSummary } from "@/components/factory/ExecutionSummary";
import { ExecutionStatusBadge, QualityBadge } from "@/components/factory/StatusBadge";
import { QualityGate } from "@/components/factory/QualityGate";
import { EmptyState, ErrorState } from "@/components/factory/States";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useArtifacts, useExecution, useQualityReport } from "@/hooks/use-factory";
import { formatBytes, formatDuration, formatRelative, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/executions/$executionId")({
  head: ({ params }) => ({
    meta: [
      { title: `Execution ${params.executionId} · Factory Console` },
      {
        name: "description",
        content:
          "Pipeline, logs, artifacts, quality results and failure details for a single Factory execution.",
      },
      { property: "og:title", content: `Execution ${params.executionId} · Factory Console` },
      {
        property: "og:description",
        content: "Inspect a Factory execution end to end: pipeline, logs, artifacts and quality.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ExecutionDetailPage,
});

function ExecutionDetailPage() {
  const { executionId } = Route.useParams();
  const execution = useExecution(executionId);
  const quality = useQualityReport(execution.data?.qualityReportId ?? null);
  const artifacts = useArtifacts();

  if (execution.isPending) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-9 w-72" />
        <Skeleton className="h-28 rounded-lg" />
        <Skeleton className="h-56 rounded-lg" />
      </div>
    );
  }

  if (execution.isError || !execution.data) {
    return (
      <>
        <BackLink />
        <ErrorState
          error={execution.error}
          title="This execution could not be opened"
          onRetry={() => void execution.refetch()}
        />
      </>
    );
  }

  const e = execution.data;
  const linkedArtifacts = (artifacts.data ?? []).filter((a) => e.artifactIds.includes(a.id));

  return (
    <>
      <BackLink />
      <PageHeader
        title={e.projectName}
        description={`${e.workflow} · execution ${e.id}`}
        actions={
          <>
            <ExecutionStatusBadge status={e.status} />
            <QualityBadge status={e.quality} />
          </>
        }
      />
      <BackendNotice context="this execution" />

      <section className="panel grid gap-4 p-4 sm:grid-cols-3 lg:grid-cols-6">
        <Field label="Execution ID" value={<span className="font-mono text-xs">{e.id}</span>} />
        <Field label="Project" value={e.projectName} />
        <Field label="Workflow" value={e.workflow} />
        <Field label="Started" value={formatRelative(e.startedAt)} />
        <Field label="Duration" value={formatDuration(e.durationMs)} />
        <Field label="Status" value={<span className="capitalize">{e.status}</span>} />
      </section>

      <Tabs defaultValue="pipeline" className="gap-4">
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
          <TabsTrigger value="logs">Logs</TabsTrigger>
          <TabsTrigger value="artifacts">Artifacts</TabsTrigger>
          <TabsTrigger value="quality">Quality</TabsTrigger>
          <TabsTrigger value="errors">Errors</TabsTrigger>
        </TabsList>

        <TabsContent value="pipeline">
          <div className="panel p-4">
            <ExecutionPipeline steps={e.pipeline} />
          </div>
        </TabsContent>

        <TabsContent value="logs">
          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(280px,360px)]">
            <div className="panel overflow-hidden">
              <div className="border-b border-border px-4 py-2.5">
                <span className="mono-label">Execution log</span>
              </div>
              <div className="max-h-[26rem] overflow-auto bg-background/60 p-4 font-mono text-xs leading-relaxed">
                {e.logs.length === 0 ? (
                  <p className="text-muted-foreground">No log lines reported.</p>
                ) : (
                  e.logs.map((line, i) => (
                    <div key={i} className="flex gap-3 py-0.5">
                      <span className="shrink-0 text-muted-foreground">{formatTime(line.ts)}</span>
                      <span
                        className={cn(
                          "w-12 shrink-0 uppercase",
                          line.level === "error" && "text-destructive",
                          line.level === "warn" && "text-warning",
                          line.level === "info" && "text-info",
                          line.level === "debug" && "text-muted-foreground",
                        )}
                      >
                        {line.level}
                      </span>
                      <span className="shrink-0 text-primary">{line.source}</span>
                      <span className="break-all">{line.message}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
            <ExecutionSummary key={e.id} execution={e} />
          </div>
        </TabsContent>

        <TabsContent value="artifacts">
          {linkedArtifacts.length === 0 ? (
            <EmptyState
              title="No artifacts"
              description="This execution has not delivered any artifacts."
            />
          ) : (
            <ul className="panel divide-y divide-border">
              {linkedArtifacts.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <span className="min-w-40 flex-1 font-mono text-xs">{a.name}</span>
                  <span className="mono-label">{a.type.replace("_", " ")}</span>
                  <span className="text-xs text-muted-foreground">{formatBytes(a.sizeBytes)}</span>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="quality">
          {!e.qualityReportId ? (
            <EmptyState
              title="Quality result pending"
              description="The Factory has not reported a quality gate evaluation for this execution."
            />
          ) : quality.isPending ? (
            <Skeleton className="h-72 rounded-lg" />
          ) : quality.isError || !quality.data ? (
            <ErrorState error={quality.error} title="Quality report could not be opened" />
          ) : (
            <QualityGate report={quality.data} />
          )}
        </TabsContent>

        <TabsContent value="errors">
          {e.errors.length === 0 ? (
            <EmptyState title="No errors" description="The Factory reported no failures." />
          ) : (
            <ul className="flex flex-col gap-3">
              {e.errors.map((err) => (
                <li key={err.code} className="panel border-destructive/30 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-destructive">{err.code}</span>
                    <span className="mono-label">stage · {err.stage}</span>
                  </div>
                  <p className="mt-2 text-sm">{err.message}</p>
                  {err.hint && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      Suggested action: {err.hint}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>
    </>
  );
}

function BackLink() {
  return (
    <Button asChild variant="ghost" size="sm" className="w-fit -ml-2 text-muted-foreground">
      <Link to="/executions">
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        All executions
      </Link>
    </Button>
  );
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="mono-label">{label}</dt>
      <dd className="mt-1 text-sm">{value}</dd>
    </div>
  );
}
