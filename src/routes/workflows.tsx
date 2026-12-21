import { createFileRoute } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/factory/PageHeader";
import { BackendNotice } from "@/components/factory/DataModeBadge";
import { StatusBadge } from "@/components/factory/StatusBadge";
import { CardsSkeleton, ErrorState } from "@/components/factory/States";
import { useWorkflows } from "@/hooks/use-factory";
import { formatRelative } from "@/lib/format";

export const Route = createFileRoute("/workflows")({
  head: () => ({
    meta: [
      { title: "Workflows · Factory Console" },
      {
        name: "description",
        content:
          "Factory workflows available to the control plane, with version, stages and last run time.",
      },
      { property: "og:title", content: "Workflows · Factory Console" },
      {
        property: "og:description",
        content: "Every workflow definition the Universal AI Software Factory can execute.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: WorkflowsPage,
});

function WorkflowsPage() {
  const workflows = useWorkflows();

  return (
    <>
      <PageHeader
        title="Workflows"
        description="Execution graphs the Factory can run. Definitions live in the backend."
      />
      <BackendNotice context="these workflow definitions" />

      {workflows.isPending ? (
        <CardsSkeleton count={4} />
      ) : workflows.isError ? (
        <ErrorState error={workflows.error} onRetry={() => void workflows.refetch()} />
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {(workflows.data ?? []).map((w) => (
            <li key={w.id} className="panel lift-card p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold">
                    {w.name} <span className="mono-label ml-1">{w.version}</span>
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">{w.description}</p>
                </div>
                <StatusBadge
                  tone={w.status === "available" ? "success" : "neutral"}
                  label={w.status}
                />
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                {w.stages.map((stage, i) => (
                  <span key={stage} className="flex items-center gap-1.5">
                    <span className="rounded-md border border-border bg-surface-raised px-2 py-1 font-mono text-[11px]">
                      {stage}
                    </span>
                    {i < w.stages.length - 1 && (
                      <ChevronRight className="size-3 text-muted-foreground" aria-hidden="true" />
                    )}
                  </span>
                ))}
              </div>
              <p className="mono-label mt-4">Last run · {formatRelative(w.lastRunAt)}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
