import { useMutation, useQuery, type UseQueryResult } from "@tanstack/react-query";
import { useHydrated } from "./use-hydrated";
import { getActivity, getFactoryHealth, getFactoryStats } from "@/api/factory";
import { listProjects } from "@/api/projects";
import { getExecution, listExecutions } from "@/api/executions";
import { listArtifacts } from "@/api/artifacts";
import { getQualityOverview, getQualityReport } from "@/api/quality";
import { listAgents, listWorkflows } from "@/api/agents";
import { startGeneration } from "@/api/generation";
import { classifyRequirement, getCapabilityCatalog } from "@/api/capabilities";

/**
 * Factory reads happen in the browser only. The Console renders skeletons during
 * SSR and until hydration completes, which keeps server and client markup
 * identical and guarantees displayed data always came from a real response.
 */
function useFactoryQuery<T>(
  key: readonly unknown[],
  queryFn: () => Promise<T>,
  enabled = true,
): UseQueryResult<T, unknown> & { isPending: boolean } {
  const hydrated = useHydrated();
  const query = useQuery({
    queryKey: key,
    queryFn,
    retry: 1,
    staleTime: 15_000,
    enabled: hydrated && enabled,
  });
  return { ...query, isPending: !hydrated || query.isPending } as UseQueryResult<T, unknown> & {
    isPending: boolean;
  };
}

export const useFactoryHealth = () => useFactoryQuery(["factory", "health"], getFactoryHealth);

export const useFactoryStats = () => useFactoryQuery(["factory", "stats"], getFactoryStats);

export const useActivity = () => useFactoryQuery(["factory", "activity"], getActivity);

export const useProjects = () => useFactoryQuery(["projects"], listProjects);

export const useExecutions = () => useFactoryQuery(["executions"], listExecutions);

export const useExecution = (id: string) =>
  useFactoryQuery(["executions", id], () => getExecution(id));

export const useArtifacts = () => useFactoryQuery(["artifacts"], listArtifacts);

export const useQualityOverview = () => useFactoryQuery(["quality", "overview"], getQualityOverview);

export const useQualityReport = (id: string | null) =>
  useFactoryQuery(
    ["quality", "report", id],
    () => getQualityReport(id as string),
    Boolean(id),
  );

export const useAgents = () => useFactoryQuery(["agents"], listAgents);

export const useWorkflows = () => useFactoryQuery(["workflows"], listWorkflows);

export const useStartGeneration = () => useMutation({ mutationFn: startGeneration });

export const useCapabilityCatalog = () =>
  useFactoryQuery(["factory", "capabilities"], getCapabilityCatalog);

export const useClassifyRequirement = () => useMutation({ mutationFn: classifyRequirement });
