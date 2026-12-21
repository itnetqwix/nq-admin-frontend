import { Spinner } from 'src/components/ui/spinner'
import { Skeleton } from 'src/components/ui/skeleton'

/** Centered loading indicator for admin panels (not full-page). */
export function AdminLoadingState({ message = 'Loading…', minHeight = 240 }) {
  return (
    <div className='flex flex-col items-center justify-center gap-4 bg-surface-soft py-8 text-foreground' style={{ minHeight }}>
      <Spinner size={28} label={message || 'Loading'} />
      {message ? <p className='m-0 font-mono text-xs text-muted'>{message}</p> : null}
    </div>
  )
}

/** Skeleton placeholder for taxonomy / two-column master-detail layouts. */
export function AdminMasterDetailSkeleton() {
  return (
    <div className='flex flex-col gap-4 md:flex-row'>
      <Skeleton className='h-[360px] w-full shrink-0 rounded-xl bg-surface-strong md:w-[280px]' />
      <Skeleton className='h-[360px] flex-1 rounded-xl bg-surface-strong' />
    </div>
  )
}
