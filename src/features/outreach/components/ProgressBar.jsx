import { cn } from 'src/lib/cn'

/** Thin horizontal bar filled to `pct` (0 to 100). */
export default function ProgressBar({ pct, className }) {
  return (
    <div className={cn('h-2 overflow-hidden rounded-full bg-surface-soft', className)}>
      <div className='h-full bg-primary' style={{ width: `${pct}%` }} />
    </div>
  )
}
