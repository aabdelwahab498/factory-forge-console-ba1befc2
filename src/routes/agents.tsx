import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/factory/PageHeader";
import { BackendNotice } from "@/components/factory/DataModeBadge";
import { StatusBadge, type BadgeTone } from "@/components/factory/StatusBadge";
import { ErrorState, CardsSkeleton } from "@/components/factory/States";
import { useAgents } from "@/hooks/use-factory";
import { formatRelative } from "@/lib/format";
import type { Agent } from "@/types/factory";

export const Route = createFileRoute("/agents")({
  head: () => ({
    meta: [
      { title: "Agents · Factory Console" },
      {
        name: "description",
        content:
          "Observability over the Factory agent pool: role, capability, status, current task and last activity.",
      },
      { property: "og:title", content: "Agents · Factory Console" },
      {
        property: "og:description",
        content: "See what every Factory agent is doing right now.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AgentsPage,
});

const tone: Record<Agent["status"], BadgeTone> = {
  ready: "success",
  busy: "active",
  offline: "neutral",
  unknown: "neutral",
};

function AgentsPage() {
  const agents = useAgents();

  return (
    <>
      <PageHeader
        title="Agents"
        description="Read-only visibility into the agent pool owned by the Factory runtime."
      />
      <BackendNotice context="this agent pool" />

      {agents.isPending ? (
        <CardsSkeleton />
      ) : agents.isError ? (
        <ErrorState error={agents.error} onRetry={() => void agents.refetch()} />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {(agents.data ?? []).map((a) => (
            <li key={a.id} className="panel flex h-full flex-col p-4">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-sm font-semibold">{a.name}</h2>
                <StatusBadge tone={tone[a.status]} label={a.status} pulse={a.status === "busy"} />
              </div>
              <p className="mono-label mt-1">{a.role}</p>
              <p className="mt-3 text-sm text-muted-foreground">{a.capability}</p>
              <dl className="mt-4 space-y-2 border-t border-border pt-3">
                <div>
                  <dt className="mono-label">Current task</dt>
                  <dd className="mt-0.5 text-sm">{a.currentTask ?? "—"}</dd>
                </div>
                <div>
                  <dt className="mono-label">Last activity</dt>
                  <dd className="mt-0.5 text-xs text-muted-foreground">
                    {formatRelative(a.lastActivityAt)}
                  </dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
