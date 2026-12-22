import { cn } from 'src/lib/cn'
import { FILTERS, LABELS } from '../filters'

export default function InboxTabs({ tab, rows, onTab }) {
  return (
    <div className='flex flex-wrap gap-1 rounded-lg bg-hover p-1'>
      {Object.entries(LABELS).map(([k, l]) => (
        <button
          key={k}
          type='button'
          onClick={() => onTab(k)}
          className={cn('rounded-md px-3 py-1.5 text-sm', tab === k ? 'bg-card font-medium text-foreground shadow-card' : 'text-muted hover:text-foreground')}
        >
          {l} <span className='ml-1 text-xs text-muted'>{rows.filter(FILTERS[k]).length}</span>
        </button>
      ))}
    </div>
  )
}
