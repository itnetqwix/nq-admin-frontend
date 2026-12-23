import { Chip } from 'src/features/outreach/components'
import { formatMs } from '../helpers'

/** What the agent did, in order: tool, whether it worked, how long it took and its note. */
export default function StepsTimeline({ steps }) {
  if (!steps.length) return <p className='text-sm text-muted'>No steps yet.</p>
  return (
    <ol className='space-y-1.5'>
      {steps.map((s, i) => (
        <li key={i} className='flex flex-wrap items-baseline gap-2 text-sm'>
          <span className='w-6 text-xs text-muted'>{s.n ?? i + 1}</span>
          <code className='text-xs'>{String(s.tool)}</code>
          <Chip tone={s.ok ? 'success' : 'danger'}>{s.ok ? 'ok' : 'failed'}</Chip>
          <span className='text-xs text-muted'>{formatMs(s.ms)}</span>
          {s.note ? <span className='text-muted'>{String(s.note)}</span> : null}
        </li>
      ))}
    </ol>
  )
}
