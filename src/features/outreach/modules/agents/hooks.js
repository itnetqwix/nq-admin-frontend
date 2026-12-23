import { useOutreachMutation, useOutreachQuery } from 'src/features/outreach/api'
import { notifyError } from 'src/features/outreach/lib'
import { isRunning, proposalsPath } from './helpers'

export const useAgents = () => useOutreachQuery('/agents')
export const useAgentRuns = () => useOutreachQuery('/agent-runs', { refetchInterval: q => ((q.state.data || []).some(r => isRunning(r.status)) ? 2000 : false) })
/** One run; polls every 2 s while it is running. */
export const useAgentRun = id =>
  useOutreachQuery(`/agent-runs/${id}`, { enabled: Boolean(id), staleTime: 0, refetchInterval: q => (isRunning(q.state.data?.status) ? 2000 : false) })
export const useProposals = status => useOutreachQuery(proposalsPath(status))

/** Start an agent run. `onStarted(runId)` runs after the server accepts it. */
export function useStartRun(onStarted) {
  return useOutreachMutation({ onSuccess: r => onStarted?.(r.runId), onError: notifyError })
}
export const startRunArgs = (agent, input) => ({ method: 'POST', path: `/agents/${agent}/run`, body: { input } })

export const useDecideProposal = () => useOutreachMutation({ onError: notifyError })
export const decideArgs = (id, verb, body) => ({ method: 'POST', path: `/proposals/${id}/${verb}`, body })
