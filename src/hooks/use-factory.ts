import { useMutation, useQuery, useQueryClient, type UseQueryResult } from "@tanstack/react-query";
import { useHydrated } from "./use-hydrated";
import { getActivity, getFactoryHealth, getFactoryStats } from "@/api/factory";
import { getProject, listProjects } from "@/api/projects";
import { getExecution, listExecutions } from "@/api/executions";
import { listArtifacts } from "@/api/artifacts";
import { getQualityOverview, getQualityReport } from "@/api/quality";
import { listAgents, listWorkflows } from "@/api/agents";
import { startGeneration } from "@/api/generation";
import { classifyRequirement, getCapabilityCatalog } from "@/api/capabilities";
import {
  decideApproval,
  getDashboardSummary,
  getFinOps,
  getSla,
  listApprovals,
  listSecurityLogs,
} from "@/api/platform";
import type { ExecutionDetail, ExecutionStatus } from "@/types/factory";

/**
 * Factory reads happen in the browser only. The Console renders skeletons during
 * SSR and until hydration completes, which keeps server and client markup
 * identical and guarantees displayed data always came from a real response.
 */
function useFactoryQuery<T>(
  key: readonly unknown[],
  queryFn: () => Promise<T>,
  enabled = true,
  refetchInterval?:
    number | false | ((query: { state: { data: T | undefined } }) => number | false),
): UseQueryResult<T, unknown> & { isPending: boolean } {
  const hydrated = useHydrated();
  const query = useQuery({
    queryKey: key,
    queryFn,
    retry: 1,
    staleTime: 15_000,
    enabled: hydrated && enabled,
    ...(refetchInterval !== undefined
      ? { refetchInterval: refetchInterval as number | false }
      : {}),
  });
  return { ...query, isPending: !hydrated || query.isPending } as UseQueryResult<T, unknown> & {
    isPending: boolean;
  };
}

export const useFactoryHealth = () => useFactoryQuery(["factory", "health"], getFactoryHealth);

export const useFactoryStats = () => useFactoryQuery(["factory", "stats"], getFactoryStats);

export const useDashboardSummary = () =>
  useFactoryQuery(["factory", "dashboard", "summary"], getDashboardSummary);

export const useActivity = () => useFactoryQuery(["factory", "activity"], getActivity);

export const useProjects = () => useFactoryQuery(["projects"], listProjects);

export const useProject = (id: string) => useFactoryQuery(["projects", id], () => getProject(id));

export const useExecutions = () => useFactoryQuery(["executions"], listExecutions);

/** Terminal states reported by the Factory backend; polling stops on these. */
const TERMINAL: ExecutionStatus[] = ["completed", "passed", "failed", "cancelled"];

/**
 * Live execution monitor. Polls the real backend every 2s and stops as soon as
 * the Factory reports a terminal state — no simulated progress, no leaked timers.
 */
export const useExecution = (id: string) =>
  useFactoryQuery(["executions", id], () => getExecution(id), true, ((query: {
    state: { data: ExecutionDetail | undefined };
  }) => (query.state.data && TERMINAL.includes(query.state.data.status) ? false : 2000)) as never);

export const useArtifacts = () => useFactoryQuery(["artifacts"], listArtifacts);

export const useQualityOverview = () =>
  useFactoryQuery(["quality", "overview"], getQualityOverview);

export const useQualityReport = (id: string | null) =>
  useFactoryQuery(["quality", "report", id], () => getQualityReport(id as string), Boolean(id));

export const useAgents = () => useFactoryQuery(["agents"], listAgents);

export const useWorkflows = () => useFactoryQuery(["workflows"], listWorkflows);

export const useStartGeneration = () => useMutation({ mutationFn: startGeneration });

export const useCapabilityCatalog = () =>
  useFactoryQuery(["factory", "capabilities"], getCapabilityCatalog);

export const useClassifyRequirement = () => useMutation({ mutationFn: classifyRequirement });

export const useApprovals = () => useFactoryQuery(["approvals"], listApprovals);

export const useDecideApproval = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, approve, comment }: { id: string; approve: boolean; comment?: string }) =>
      decideApproval(id, approve, comment),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["approvals"] });
      void queryClient.invalidateQueries({ queryKey: ["factory", "dashboard", "summary"] });
    },
  });
};

export const useSecurityLogs = () => useFactoryQuery(["security", "logs"], listSecurityLogs);

export const useFinOps = () => useFactoryQuery(["tenant", "finops"], getFinOps);

export const useSla = () => useFactoryQuery(["tenant", "sla"], getSla);
