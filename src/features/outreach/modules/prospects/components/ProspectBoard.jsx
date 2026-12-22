import { useState } from 'react'
import { cn } from 'src/lib/cn'
import { HUMAN_STATUSES, PIPELINE, words } from 'src/features/outreach/lib'

/** Pipeline board. Cards can be dragged into the stages a person sets by hand (when `canMove`). */
export default function ProspectBoard({ rows, canMove, onOpen, onMove }) {
  const [overCol, setOverCol] = useState('')
  const drop = (e, st) => {
    e.preventDefault()
    setOverCol('')
    const id = e.dataTransfer.getData('text/plain')
    if (id) onMove(id, st)
  }
  return (
    <div>
      <p className='mb-2 text-xs text-muted'>Drag a card to record what happened (reply, rate card, booked, declined). Early stages are set by sending, so they cannot be dragged.</p>
      <div className='flex gap-3 overflow-x-auto pb-2'>
        {PIPELINE.map(st => {
          const items = rows.filter(o => o.status === st)
          const droppable = HUMAN_STATUSES.includes(st) && canMove
          return (
            <div
              key={st}
              className={cn('w-56 shrink-0 rounded-lg border border-border bg-surface-soft p-2', overCol === st && 'ring-2 ring-accent/50')}
              onDragOver={droppable ? e => { e.preventDefault(); setOverCol(st) } : undefined}
              onDragLeave={droppable ? () => setOverCol('') : undefined}
              onDrop={droppable ? e => drop(e, st) : undefined}
            >
              <h4 className='mb-2 flex justify-between text-xs font-semibold uppercase text-muted'>{words(st)}<span>{items.length}</span></h4>
              <div className='space-y-2'>
                {items.map(o => {
                  const drag = droppable && !o.doNotContact
                  return (
                    <div key={o._id} draggable={drag} onDragStart={e => e.dataTransfer.setData('text/plain', o._id)} onClick={() => onOpen(o)} className={cn('rounded-md border border-border bg-card p-2 text-sm', drag ? 'cursor-grab' : 'cursor-pointer')}>
                      <div className='font-semibold'>{o.name}</div>
                      <div className='text-xs text-muted'>{`${o.sector || ''} · ${o.channel || ''}`}</div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
