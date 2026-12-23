import Link from 'next/link'
import { Chip } from 'src/features/outreach/components'
import RunForm from './RunForm'

/** One agent: what it does, whether it can run now, and how to start it. */
export default function AgentCard({ agent, canRun, busy, onRun }) {
  const unavailable = agent.available === false
  return (
    <section className='flex flex-col rounded-xl border border-border bg-card p-4'>
      <div className='mb-1 flex flex-wrap items-center gap-2'>
        <h3 className='text-sm font-semibold'>{String(agent.title)}</h3>
        {agent.needsWeb ? <Chip tone='info'>uses web</Chip> : null}
        <Chip tone={unavailable ? 'warning' : 'success'}>{unavailable ? 'unavailable' : 'available'}</Chip>
      </div>
      <p className='text-sm text-muted'>{String(agent.summary || '')}</p>
      {unavailable && agent.why ? <p className='mt-2 text-xs text-warning-fg'>{String(agent.why)}</p> : null}
      <div className='mt-3'>
        {agent.name === 'prep' ? (
          <p className='text-sm'>
            Start from a prospect&apos;s page. <Link href='/apps/outreach/prospects' className='text-accent hover:underline'>Open prospects</Link>
          </p>
        ) : !canRun ? (
          <p className='text-xs text-muted'>Your role can look at runs but not start them.</p>
        ) : (
          <RunForm agent={agent.name} disabled={unavailable} busy={busy} onRun={onRun} />
        )}
      </div>
    </section>
  )
}
