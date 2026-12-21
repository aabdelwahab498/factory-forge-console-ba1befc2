import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/factory/PageHeader";
import { BackendNotice } from "@/components/factory/DataModeBadge";
import { StatusBadge, type BadgeTone } from "@/components/factory/StatusBadge";
import { ErrorState, CardsSkeleton, EmptyState } from "@/components/factory/States";
import { Bot } from "lucide-react";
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
      ) : agents.data?.length === 0 ? (
        <EmptyState
          title="No agents reported"
          description="Agent stations appear when the Factory reports its workers."
          icon={<Bot className="size-9" aria-hidden="true" />}
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {(agents.data ?? []).map((a) => (
            <li key={a.id} className="panel lift-card metric-orbit flex h-full flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="factory-orb grid size-12 shrink-0 place-items-center rounded-2xl font-display text-lg text-primary">
                  {a.name.slice(0, 2).toUpperCase()}
                </div>
                <StatusBadge tone={tone[a.status]} label={a.status} pulse={a.status === "busy"} />
              </div>
              <h2 className="mt-4 text-lg font-medium">{a.name}</h2>
              <p className="mono-label mt-1">{a.role}</p>
              <p className="mt-3 text-sm text-muted-foreground">{a.capability}</p>
              <dl className="mt-5 space-y-3 border-t border-border pt-4">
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
