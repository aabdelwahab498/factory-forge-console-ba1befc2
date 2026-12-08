import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/factory/PageHeader";
import { BackendNotice } from "@/components/factory/DataModeBadge";
import { ExecutionTable } from "@/components/factory/ExecutionTable";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/factory/States";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useExecutions } from "@/hooks/use-factory";

export const Route = createFileRoute("/executions/")({
  validateSearch: z.object({ project: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Executions · Factory Console" },
      {
        name: "description",
        content:
          "Full execution history of the Universal AI Software Factory with status, duration and quality gate outcome.",
      },
      { property: "og:title", content: "Executions · Factory Console" },
      {
        property: "og:description",
        content: "Inspect every Factory workflow run and drill into pipeline, logs and artifacts.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ExecutionsPage,
});

function ExecutionsPage() {
  const { project } = Route.useSearch();
  const executions = useExecutions();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");

  const rows = useMemo(() => {
    let list = executions.data ?? [];
    if (project) list = list.filter((e) => e.projectId === project);
    if (status !== "all") list = list.filter((e) => e.status === status);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (e) =>
          e.id.toLowerCase().includes(q) ||
          e.projectName.toLowerCase().includes(q) ||
          e.workflow.toLowerCase().includes(q),
      );
    }
    return list;
  }, [executions.data, project, status, query]);

  return (
    <>
      <PageHeader
        title="Executions"
        description={
          project ? `Filtered to project ${project}` : "Every workflow run reported by the Factory."
        }
      />
      <BackendNotice context="this execution history" />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search executions"
            aria-label="Search executions"
            className="pl-8"
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-44" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {["all", "queued", "running", "validating", "passed", "failed", "cancelled"].map(
              (s) => (
                <SelectItem key={s} value={s}>
                  {s === "all" ? "All statuses" : s}
                </SelectItem>
              ),
            )}
          </SelectContent>
        </Select>
      </div>

      {executions.isPending ? (
        <TableSkeleton rows={6} cols={7} />
      ) : executions.isError ? (
        <ErrorState error={executions.error} onRetry={() => void executions.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No executions"
          description="No Factory runs match the current filters."
        />
      ) : (
        <ExecutionTable executions={rows} />
      )}
    </>
  );
}
