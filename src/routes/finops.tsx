import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/factory/PageHeader";
import { BackendNotice } from "@/components/factory/DataModeBadge";
import { MetricCard } from "@/components/factory/MetricCard";
import { TelemetryBars } from "@/components/factory/TelemetryBars";
import { EmptyState, ErrorState } from "@/components/factory/States";
import { Skeleton } from "@/components/ui/skeleton";
import { useFinOps } from "@/hooks/use-factory";

export const Route = createFileRoute("/finops")({
  head: () => ({
    meta: [
      { title: "FinOps · Factory Console" },
      {
        name: "description",
        content:
          "Token consumption and model cost reported by the Factory for the current tenant period.",
      },
      { property: "og:title", content: "FinOps · Factory Console" },
      {
        property: "og:description",
        content: "Real LLM token usage and cost figures returned by the Factory backend.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FinOpsPage,
});

const number = (value: number | null) =>
  value == null ? "Not available" : value.toLocaleString("en-US");

const money = (value: number | null) =>
  value == null
    ? "Not available"
    : `$${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

function FinOpsPage() {
  const finops = useFinOps();

  return (
    <>
      <PageHeader
        title="FinOps"
        description="Token usage and cost as reported by the Factory. Nothing is estimated in the Console."
      />
      <BackendNotice context="these cost figures" />

      {finops.isPending ? (
        <Skeleton className="h-28 rounded-lg" />
      ) : finops.isError || !finops.data ? (
        <ErrorState error={finops.error} onRetry={() => void finops.refetch()} />
      ) : (
        <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Tokens used" value={number(finops.data.tokensUsed)} />
            <MetricCard label="Token budget" value={number(finops.data.tokenBudget)} />
            <MetricCard label="Cost" value={money(finops.data.costUsd)} emphasis="primary" />
            <MetricCard label="Budget" value={money(finops.data.budgetUsd)} />
          </section>

          {finops.data.byModel.length > 0 && (
            <TelemetryBars
              title="Model cost distribution"
              rows={finops.data.byModel.map((model) => ({
                label: model.model,
                value: model.costUsd,
                display: money(model.costUsd),
              }))}
            />
          )}

          <section className="panel">
            <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
              <span className="mono-label">Usage by model</span>
              <span className="mono-label">{finops.data.period ?? "Period not reported"}</span>
            </div>
            {finops.data.byModel.length === 0 ? (
              <EmptyState
                title="No breakdown"
                description="The Factory did not return a per-model breakdown."
              />
            ) : (
              <ul className="divide-y divide-border">
                {finops.data.byModel.map((m) => (
                  <li key={m.model} className="flex flex-wrap items-center gap-3 px-4 py-3">
                    <span className="min-w-40 flex-1 font-mono text-xs">{m.model}</span>
                    <span className="text-xs text-muted-foreground">{number(m.tokens)} tokens</span>
                    <span className="text-sm">{money(m.costUsd)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  );
}
