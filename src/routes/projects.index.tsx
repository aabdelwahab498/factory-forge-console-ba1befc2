import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { LayoutGrid, Rows3, Search } from "lucide-react";
import { PageHeader } from "@/components/factory/PageHeader";
import { BackendNotice } from "@/components/factory/DataModeBadge";
import { CardsSkeleton, EmptyState, ErrorState } from "@/components/factory/States";
import { QualityBadge, StatusBadge, type BadgeTone } from "@/components/factory/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useProjects } from "@/hooks/use-factory";
import { formatRelative } from "@/lib/format";
import type { Project } from "@/types/factory";

export const Route = createFileRoute("/projects/")({
  head: () => ({
    meta: [
      { title: "Projects · Factory Console" },
      {
        name: "description",
        content:
          "Browse, search and filter every software project managed by the Universal AI Software Factory.",
      },
      { property: "og:title", content: "Projects · Factory Console" },
      {
        property: "og:description",
        content: "Every Factory project with technology, last execution and quality gate state.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProjectsPage,
});

const statusTone: Record<Project["status"], BadgeTone> = {
  generated: "success",
  generating: "active",
  draft: "neutral",
  failed: "danger",
  unknown: "neutral",
};

function ProjectsPage() {
  const projects = useProjects();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("updated");
  const [view, setView] = useState<"grid" | "list">("grid");

  const visible = useMemo(() => {
    let rows = projects.data ?? [];
    if (query.trim()) {
      const q = query.toLowerCase();
      rows = rows.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.technology.toLowerCase().includes(q),
      );
    }
    if (status !== "all") rows = rows.filter((p) => p.status === status);
    return [...rows].sort((a, b) =>
      sort === "name"
        ? a.name.localeCompare(b.name)
        : new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  }, [projects.data, query, status, sort]);

  return (
    <>
      <PageHeader
        title="Projects"
        description="Software projects owned by the Factory workspace manager."
        actions={
          <Button asChild size="sm">
            <Link to="/generation">New project</Link>
          </Button>
        }
      />
      <BackendNotice context="this project list" />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects"
            aria-label="Search projects"
            className="pl-8"
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-40" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="generated">Generated</SelectItem>
            <SelectItem value="generating">Generating</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger className="w-40" aria-label="Sort projects">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="updated">Recently updated</SelectItem>
            <SelectItem value="name">Name</SelectItem>
          </SelectContent>
        </Select>
        <div
          className="flex rounded-md border border-border p-0.5"
          role="group"
          aria-label="View mode"
        >
          <Button
            variant={view === "grid" ? "secondary" : "ghost"}
            size="icon"
            className="size-8"
            aria-pressed={view === "grid"}
            aria-label="Grid view"
            onClick={() => setView("grid")}
          >
            <LayoutGrid className="size-4" />
          </Button>
          <Button
            variant={view === "list" ? "secondary" : "ghost"}
            size="icon"
            className="size-8"
            aria-pressed={view === "list"}
            aria-label="List view"
            onClick={() => setView("list")}
          >
            <Rows3 className="size-4" />
          </Button>
        </div>
      </div>

      {projects.isPending ? (
        <CardsSkeleton />
      ) : projects.isError ? (
        <ErrorState error={projects.error} onRetry={() => void projects.refetch()} />
      ) : visible.length === 0 ? (
        <EmptyState
          title="No projects match"
          description="Adjust the search or filters, or start a new Factory generation."
          action={
            <Button asChild size="sm" variant="outline">
              <Link to="/generation">Start generation</Link>
            </Button>
          }
        />
      ) : view === "grid" ? (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((p) => (
            <li key={p.id}>
              <ProjectCard project={p} />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="panel divide-y divide-border">
          {visible.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-40 flex-1">
                <div className="text-sm font-medium">{p.name}</div>
                <div className="mono-label">
                  {p.technology} · {p.language}
                </div>
              </div>
              <StatusBadge tone={statusTone[p.status]} label={p.status} />
              <QualityBadge status={p.quality} />
              <span className="text-xs text-muted-foreground">
                {formatRelative(p.lastExecutionAt)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="panel flex h-full flex-col p-4 transition-colors hover:border-border-strong">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold">{project.name}</h3>
        <StatusBadge tone={statusTone[project.status]} label={project.status} />
      </div>
      <p className="mono-label mt-1">
        {project.technology} · {project.language}
      </p>
      <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{project.description}</p>
      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3">
        <div>
          <dt className="mono-label">Quality gate</dt>
          <dd className="mt-1">
            <QualityBadge status={project.quality} />
          </dd>
        </div>
        <div>
          <dt className="mono-label">Last execution</dt>
          <dd className="mt-1 text-xs text-muted-foreground">
            {formatRelative(project.lastExecutionAt)}
          </dd>
        </div>
      </dl>
      <div className="mt-4 flex items-center justify-between">
        <span className="mono-label">Updated {formatRelative(project.updatedAt)}</span>
        <Button asChild size="sm" variant="outline">
          <Link to="/projects/$projectId" params={{ projectId: project.id }}>
            Open project
          </Link>
        </Button>
      </div>
    </article>
  );
}
