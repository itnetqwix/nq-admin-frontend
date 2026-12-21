import Icon from 'src/@core/components/icon'
import { ops } from 'src/styles/opsSurface'
import { cn } from 'src/lib/cn'

const TONES = {
  default: { value: 'text-foreground', soft: 'bg-surface-strong', icon: 'text-body' },
  warn: { value: 'text-[var(--nq-clay)]', soft: 'bg-warning-bg', icon: 'text-[var(--nq-clay)]' },
  danger: { value: 'text-danger', soft: 'bg-danger-bg', icon: 'text-danger' },
  accent: { value: 'text-[var(--nq-indigo-deep)]', soft: 'bg-[var(--nq-soft-indigo)]', icon: 'text-accent' },
  success: { value: 'text-live', soft: 'bg-success-bg', icon: 'text-live' },
  live: { value: 'text-live', soft: 'bg-success-bg', icon: 'text-live' }
}

/** Compact metric tile: label, optional icon chip, big number, optional hint. */
export default function OpsMetricTile({ label, value, hint, onClick, tone = 'default', icon }) {
  const t = TONES[tone] || TONES.default
  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? e => (e.key === 'Enter' || e.key === ' ') && onClick() : undefined}
      className={cn(
        'h-full rounded-xl bg-surface p-[10px] shadow-card transition sm:p-4',
        onClick && 'cursor-pointer hover:-translate-y-px hover:bg-surface-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
      )}
    >
      <div className='mb-1 flex items-start justify-between gap-2 sm:mb-2'>
        <p className='m-0 font-mono text-[11px] uppercase tracking-[0.06em] text-muted'>{label}</p>
        {icon ? (
          <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-md', t.soft, t.icon)}>
            <Icon icon={icon} fontSize={16} />
          </span>
        ) : null}
      </div>
      <p className={cn('m-0 text-2xl font-semibold leading-[1.05] tracking-[-0.4px] tabular-nums md:text-[34px]', t.value)} style={{ fontFamily: ops.scoreboard }}>
        {value}
      </p>
      {hint ? <p className='m-0 mt-1.5 text-xs leading-snug text-muted'>{hint}</p> : null}
    </div>
  )
}
