import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { PageHeader } from "@/components/factory/PageHeader";
import { BackendNotice } from "@/components/factory/DataModeBadge";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/factory/States";
import { StatusBadge, type BadgeTone } from "@/components/factory/StatusBadge";
import { Button } from "@/components/ui/button";
import { useApprovals, useDecideApproval } from "@/hooks/use-factory";
import { formatRelative } from "@/lib/format";
import type { ApprovalStatus } from "@/types/factory";

export const Route = createFileRoute("/approvals")({
  head: () => ({
    meta: [
      { title: "Approvals · Factory Console" },
      {
        name: "description",
        content:
          "Human governance gates raised by the Factory: review pending approvals and record a decision.",
      },
      { property: "og:title", content: "Approvals · Factory Console" },
      {
        property: "og:description",
        content: "Review and decide the governance gates the Factory raised during generation.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ApprovalsPage,
});

const tone: Record<ApprovalStatus, BadgeTone> = {
  pending: "warning",
  approved: "success",
  rejected: "danger",
  expired: "neutral",
  unknown: "neutral",
};

function ApprovalsPage() {
  const approvals = useApprovals();
  const decide = useDecideApproval();

  const submit = (id: string, approve: boolean) => {
    decide.mutate(
      { id, approve },
      {
        onSuccess: () => toast.success(approve ? "Approval recorded" : "Rejection recorded"),
        onError: () => toast.error("The Factory did not accept the decision"),
      },
    );
  };

  return (
    <>
      <PageHeader
        title="Approvals"
        description="The Factory pauses at governance gates. Decisions are recorded by the backend, never simulated here."
      />
      <BackendNotice context="these approval requests" />

      {approvals.isPending ? (
        <TableSkeleton rows={4} cols={4} />
      ) : approvals.isError ? (
        <ErrorState error={approvals.error} onRetry={() => void approvals.refetch()} />
      ) : approvals.data.length === 0 ? (
        <EmptyState
          title="No approvals"
          description="The Factory has not raised any governance gates."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {approvals.data.map((a) => (
            <li key={a.id} className="panel p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-60 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold">{a.title}</h2>
                    <StatusBadge tone={tone[a.status]} label={a.status} />
                    <StatusBadge tone="info" label={a.gate} dot={false} />
                  </div>
                  {a.summary && <p className="mt-1.5 text-sm text-muted-foreground">{a.summary}</p>}
                  <p className="mono-label mt-2">
                    {a.projectName ?? a.projectId ?? "No project"} · requested{" "}
                    {formatRelative(a.requestedAt)}
                    {a.decidedBy ? ` · decided by ${a.decidedBy}` : ""}
                  </p>
                </div>
                {a.status === "pending" && (
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      disabled={decide.isPending}
                      onClick={() => submit(a.id, true)}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={decide.isPending}
                      onClick={() => submit(a.id, false)}
                    >
                      Reject
                    </Button>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
