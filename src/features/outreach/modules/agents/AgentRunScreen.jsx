import Link from 'next/link'
import { useRouter } from 'next/router'
import AdminEmptyState from 'src/components/admin/AdminEmptyState'
import { AdminLoadingState } from 'src/components/admin/AdminLoadingState'
import { OutreachShell } from 'src/features/outreach/shell'
import RunResult from './components/RunResult'
import RunSummary from './components/RunSummary'
import StepsTimeline from './components/StepsTimeline'
import { asList } from './helpers'
import { useAgentRun } from './hooks'

function Run() {
  const { id } = useRouter().query
  const q = useAgentRun(id)
  if (!id || q.isLoading) return <AdminLoadingState message='Opening the run…' />
  if (q.error) return <AdminEmptyState title='Could not open this run' description={q.error.message} actionLabel='Try again' onAction={() => q.refetch()} />
  const run = q.data
  return (
    <div className='space-y-4'>
      <Link href='/apps/outreach/agents' className='text-sm text-accent'>← Agents</Link>
      <RunSummary run={run} />
      <section className='rounded-xl border border-border bg-card p-4'>
        <h3 className='mb-2 text-sm font-semibold'>Result</h3>
        <RunResult run={run} />
      </section>
      <section className='rounded-xl border border-border bg-card p-4'>
        <h3 className='mb-2 text-sm font-semibold'>Steps</h3>
        <StepsTimeline steps={asList(run.steps)} />
      </section>
    </div>
  )
}

export default function AgentRunScreen() {
  return (
    <OutreachShell title='Agent run' subtitle='What the agent did and what it found.'>
      <Run />
    </OutreachShell>
  )
}
