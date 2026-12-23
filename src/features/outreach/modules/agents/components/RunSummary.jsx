import { Chip } from 'src/features/outreach/components'
import { fmtDate } from 'src/features/outreach/lib'
import { agentTitle, inputLines, isRunning, runTone, totalTokens } from '../helpers'

/** Status, who started it, input and usage for one run. */
export default function RunSummary({ run }) {
  const lines = inputLines(run.input)
  return (
    <div className='space-y-2'>
      <div className='flex flex-wrap items-center gap-2'>
        <h2 className='text-lg font-semibold'>{agentTitle(run.agent)}</h2>
        <Chip tone={runTone(run.status)}>{isRunning(run.status) ? 'running…' : run.status}</Chip>
        <span className='text-xs text-muted'>
          {run.trigger === 'schedule' ? 'Scheduled' : `Started by ${run.startedBy || 'someone'}`} {fmtDate(run.createdAt)}
          {run.finishedAt ? `, finished ${fmtDate(run.finishedAt)}` : ''}
        </span>
      </div>
      {lines.length ? (
        <dl className='text-sm'>
          {lines.map(([k, v]) => <div key={k} className='flex gap-2'><dt className='text-muted'>{k}</dt><dd>{v}</dd></div>)}
        </dl>
      ) : null}
      {run.usage ? <p className='text-xs text-muted'>Tokens used: {totalTokens(run.usage)} ({run.usage.input || 0} in, {run.usage.output || 0} out)</p> : null}
      {run.status === 'failed' || run.status === 'stopped' ? (
        <div className='rounded-lg border border-warning-border bg-warning-bg px-3 py-2 text-sm text-warning-fg'>
          {run.status === 'failed' ? 'This run failed.' : 'This run was stopped.'} {run.reason ? String(run.reason) : ''}
        </div>
      ) : null}
    </div>
  )
}
