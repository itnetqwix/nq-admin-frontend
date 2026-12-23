import { useRouter } from 'next/router'
import AdminEmptyState from 'src/components/admin/AdminEmptyState'
import { AdminLoadingState } from 'src/components/admin/AdminLoadingState'
import { OutreachShell, useOutreachUser } from 'src/features/outreach/shell'
import AgentCard from './components/AgentCard'
import CapabilitiesPanel from './components/CapabilitiesPanel'
import RunsTable from './components/RunsTable'
import StatusStrip from './components/StatusStrip'
import { startRunArgs, useAgentRuns, useAgents, useStartRun } from './hooks'

function Agents() {
  const router = useRouter()
  const { can } = useOutreachUser()
  const info = useAgents()
  const runs = useAgentRuns()
  const start = useStartRun(id => router.push(`/apps/outreach/agents/${encodeURIComponent(id)}`))
  if (info.isLoading) return <AdminLoadingState message='Loading agents…' />
  if (info.error) return <AdminEmptyState title='Could not load agents' description={info.error.message} actionLabel='Try again' onAction={() => info.refetch()} />
  const d = info.data || {}
  const agents = Array.isArray(d.agents) ? d.agents : []
  return (
    <div className='space-y-4'>
      <StatusStrip info={d} />
      <div className='grid gap-3 lg:grid-cols-3'>
        {agents.map(a => (
          <AgentCard key={a.name} agent={a} canRun={can('marketer')} busy={start.isPending} onRun={input => start.mutate(startRunArgs(a.name, input))} />
        ))}
      </div>
      <CapabilitiesPanel tools={d.tools} />
      <h3 className='text-sm font-semibold'>Recent runs</h3>
      {runs.error ? <p className='text-sm text-muted'>Could not load runs: {runs.error.message}</p> : <RunsTable rows={Array.isArray(runs.data) ? runs.data : []} />}
    </div>
  )
}

export default function AgentsScreen() {
  return (
    <OutreachShell title='Agents' subtitle='AI helpers that look things up and propose. A person decides everything.'>
      <Agents />
    </OutreachShell>
  )
}
