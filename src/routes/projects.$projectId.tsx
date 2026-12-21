import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/factory/PageHeader";
import { BackendNotice } from "@/components/factory/DataModeBadge";
import { EmptyState, ErrorState } from "@/components/factory/States";
import { ExecutionStatusBadge, QualityBadge, StatusBadge } from "@/components/factory/StatusBadge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useArtifacts, useExecutions, useProject } from "@/hooks/use-factory";
import { formatBytes, formatDuration, formatRelative } from "@/lib/format";

export const Route = createFileRoute("/projects/$projectId")({
  head: ({ params }) => ({
    meta: [
      { title: `Project ${params.projectId} · Factory Console` },
      {
        name: "description",
        content:
          "Project workspace: architecture, technology decisions, artifacts, quality, security and execution history reported by the Factory.",
      },
      { property: "og:title", content: `Project workspace · Factory Console` },
      {
        property: "og:description",
        content: "Everything the Factory produced and validated for a generated project.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProjectWorkspace,
});

function ProjectWorkspace() {
  const { projectId } = Route.useParams();
  const project = useProject(projectId);
  const executions = useExecutions();
  const artifacts = useArtifacts();

  if (project.isPending) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-9 w-72" />
        <Skeleton className="h-28 rounded-lg" />
        <Skeleton className="h-56 rounded-lg" />
      </div>
    );
  }

  if (project.isError || !project.data) {
    return (
      <>
        <BackLink />
        <ErrorState
          error={project.error}
          title="This project could not be opened"
          onRetry={() => void project.refetch()}
        />
      </>
    );
  }

  const p = project.data;
  const projectExecutions = (executions.data ?? []).filter((e) => e.projectId === p.id);
  const projectArtifacts = (artifacts.data ?? []).filter((a) => a.projectId === p.id);

  return (
    <>
      <BackLink />
      <PageHeader
        title={p.name}
        description={p.description}
        actions={
          <>
            <StatusBadge tone="neutral" label={p.status} />
            <QualityBadge status={p.quality} />
          </>
        }
      />
      <BackendNotice context="this project workspace" />

      <section className="panel grid gap-4 p-4 sm:grid-cols-3 lg:grid-cols-5">
        <Field label="Project ID" value={<span className="font-mono text-xs">{p.id}</span>} />
        <Field label="Architecture" value={p.technology} />
        <Field label="Language" value={p.language} />
        <Field label="Last execution" value={formatRelative(p.lastExecutionAt)} />
        <Field label="Updated" value={formatRelative(p.updatedAt)} />
      </section>

      <Tabs defaultValue="executions" className="gap-4">
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="executions">Executions</TabsTrigger>
          <TabsTrigger value="artifacts">Artifacts</TabsTrigger>
        </TabsList>

        <TabsContent value="executions">
          {projectExecutions.length === 0 ? (
            <EmptyState
              title="No executions"
              description="The Factory has not reported an execution for this project."
            />
          ) : (
            <ul className="panel divide-y divide-border">
              {projectExecutions.map((e) => (
                <li key={e.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <Link
                    to="/executions/$executionId"
                    params={{ executionId: e.id }}
                    className="min-w-40 flex-1 font-mono text-xs text-primary hover:underline"
                  >
                    {e.id}
                  </Link>
                  <span className="mono-label">{e.workflow}</span>
                  <ExecutionStatusBadge status={e.status} />
                  <QualityBadge status={e.quality} />
                  <span className="text-xs text-muted-foreground">
                    {formatRelative(e.startedAt)} · {formatDuration(e.durationMs)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="artifacts">
          {projectArtifacts.length === 0 ? (
            <EmptyState
              title="No artifacts"
              description="The Factory has not delivered artifacts for this project yet."
            />
          ) : (
            <ul className="panel divide-y divide-border">
              {projectArtifacts.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <span className="min-w-40 flex-1 font-mono text-xs">{a.name}</span>
                  <span className="mono-label">{a.type.replace("_", " ")}</span>
                  <span className="text-xs text-muted-foreground">{formatBytes(a.sizeBytes)}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatRelative(a.createdAt)}
                  </span>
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
    <Button asChild variant="ghost" size="sm" className="w-fit text-muted-foreground">
      <Link to="/projects">
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        All projects
      </Link>
    </Button>
  );
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="mono-label">{label}</div>
      <div className="mt-1 truncate text-sm">{value}</div>
    </div>
  );
}
