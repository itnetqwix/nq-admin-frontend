import { cn } from 'src/lib/cn'

const TONES = {
  success: 'bg-success-bg text-success-fg border-success-border',
  warning: 'bg-warning-bg text-warning-fg border-warning-border',
  danger: 'bg-danger-bg text-danger-fg border-danger-border',
  info: 'bg-info-bg text-info-fg border-info-border',
  neutral: 'bg-neutral-bg text-neutral-fg border-neutral-border',
  violet: 'bg-[var(--nq-violet-bg)] text-[var(--nq-violet-fg)] border-neutral-border',
  live: 'bg-success-bg text-success-fg border-success-border'
}

/** The one status chip: same colours for the same meaning on every screen, in light and dark. */
export default function StatusPill({ tone = 'neutral', children, dot = false, pulse = false, size = 'md', className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border font-semibold leading-normal',
        size === 'sm' ? 'px-[7px] py-px text-[11px]' : 'px-[9px] py-0.5 text-xs',
        TONES[tone] || TONES.neutral,
        className
      )}
    >
      {dot || pulse ? <span aria-hidden className={cn('h-[7px] w-[7px] shrink-0 rounded-full bg-current', pulse && 'animate-pulse motion-reduce:animate-none')} /> : null}
      {children}
    </span>
  )
}

export const STATUS_TONES = Object.keys(TONES)
