import { cn } from 'src/lib/cn'

const LEVELS = {
  ok: { label: 'Healthy', text: 'text-live', dot: 'bg-live' },
  degraded: { label: 'Degraded', text: 'text-warning-fg', dot: 'bg-warning-fg' },
  down: { label: 'Down', text: 'text-danger', dot: 'bg-danger' },
  unknown: { label: 'Unknown', text: 'text-muted', dot: 'bg-muted' }
}

/** A single system's status: coloured dot, name, and one line of detail. Optionally a link. */
export default function HealthLight({ label, level = 'unknown', detail, onClick }) {
  const l = LEVELS[level] || LEVELS.unknown
  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? e => (e.key === 'Enter' || e.key === ' ') && onClick() : undefined}
      className={cn(
        'flex items-center gap-2.5 rounded-lg border border-border bg-surface p-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        onClick && 'cursor-pointer hover:bg-surface-soft'
      )}
    >
      <span aria-hidden className={cn('h-2.5 w-2.5 shrink-0 rounded-full', l.dot)} />
      <div className='min-w-0'>
        <p className='m-0 text-[13px] font-semibold leading-snug text-foreground'>
          {label} <span className={cn('font-medium', l.text)}>· {l.label}</span>
        </p>
        {detail ? (
          <p className='m-0 truncate text-xs leading-normal text-muted' title={detail}>
            {detail}
          </p>
        ) : null}
      </div>
    </div>
  )
}
