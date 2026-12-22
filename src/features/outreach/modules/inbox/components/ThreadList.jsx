import { cn } from 'src/lib/cn'
import { Chip } from 'src/features/outreach/components'
import { catTone } from '../filters'

export default function ThreadList({ rows, currentId, onSelect }) {
  return (
    <div className='max-h-[70vh] overflow-y-auto rounded-xl border border-border bg-card'>
      {rows.length ? (
        rows.map(r => (
          <button
            key={r._id}
            type='button'
            onClick={() => onSelect(r._id)}
            className={cn('block w-full border-b border-border px-3 py-2 text-left last:border-0 hover:bg-hover', currentId === r._id && 'bg-hover')}
          >
            <div className={cn('text-sm', r.handledAt ? 'font-normal' : 'font-semibold')}>{r.outletName || 'outlet'}</div>
            <div className='mb-1 line-clamp-2 text-xs text-muted'>{r.summary || r.category}</div>
            <Chip tone={catTone(r.category)}>{r.category}</Chip>
          </button>
        ))
      ) : (
        <p className='p-3 text-sm text-muted'>No replies in this view.</p>
      )}
    </div>
  )
}
