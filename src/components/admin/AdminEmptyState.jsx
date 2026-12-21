import { muiIcon } from 'src/components/ui/icons'
import { cn } from 'src/lib/cn'
const InboxOutlinedIcon = muiIcon('InboxOutlined')

/** Empty state: soft frame, icon, title, one line of help and an optional action. */
export default function AdminEmptyState({
  title = 'Nothing here yet',
  description = 'Try adjusting filters or refresh the list.',
  actionLabel,
  onAction,
  icon: Icon = InboxOutlinedIcon,
  compact = false
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-xl bg-surface-soft px-6 text-center',
        compact ? 'm-2 min-h-[160px] py-6' : 'm-4 min-h-[220px] py-10'
      )}
    >
      <div className='flex h-12 w-12 items-center justify-center rounded-lg bg-surface text-muted shadow-card'>
        <Icon sx={{ fontSize: 22 }} />
      </div>
      <p className='m-0 font-semibold tracking-tight text-foreground'>{title}</p>
      <p className='m-0 max-w-[360px] text-[13px] leading-normal text-body'>{description}</p>
      {actionLabel && onAction ? (
        <button
          type='button'
          onClick={onAction}
          className='mt-1 rounded-md bg-foreground px-3 py-1.5 text-[13px] font-medium text-surface hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus'
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  )
}
