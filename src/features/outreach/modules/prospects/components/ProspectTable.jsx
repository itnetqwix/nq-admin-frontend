import { cn } from 'src/lib/cn'
import { Chip, ReadyCell } from 'src/features/outreach/components'
import { MANUAL_CHANNELS } from 'src/features/outreach/lib'

const COLUMNS = ['Prospect', 'Channel', 'Sector', 'Prio', 'Status', 'Ready to contact?', 'Touches']

/** Selectable table of prospects. Clicking a row opens the quick view. */
export default function ProspectTable({ rows, selected, allSelected, onToggle, onToggleAll, onOpen }) {
  return (
    <div className='overflow-x-auto rounded-lg border border-border'>
      <table className='w-full text-sm'>
        <thead className='bg-surface-soft text-left text-xs text-muted'>
          <tr>
            <th className='w-8 p-2'><input type='checkbox' checked={allSelected} onChange={e => onToggleAll(e.target.checked)} aria-label='Select all' /></th>
            {COLUMNS.map(h => <th key={h} className='p-2 font-semibold'>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(o => (
            <tr key={o._id} onClick={() => onOpen(o)} className={cn('cursor-pointer border-t border-border hover:bg-hover', selected.has(o._id) && 'bg-surface-soft')}>
              <td className='p-2' onClick={e => e.stopPropagation()}><input type='checkbox' checked={selected.has(o._id)} onChange={e => onToggle(o._id, e.target.checked)} aria-label={`Select ${o.name}`} /></td>
              <td className='p-2'>
                <div className='font-semibold'>{o.name}</div>
                {o.handle || (MANUAL_CHANNELS.includes(o.channel) && o.instagram) ? <div className='text-xs text-muted'>{o.handle || o.instagram}</div> : null}
              </td>
              <td className='p-2'><Chip tone='neutral'>{o.channel || 'other'}</Chip></td>
              <td className='p-2'>{o.sector}</td>
              <td className='p-2'>{o.priority}</td>
              <td className='p-2'><Chip status={o.status}>{o.status}</Chip></td>
              <td className='p-2'><ReadyCell missing={o.missing} /></td>
              <td className='p-2'>{o.touches || 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
