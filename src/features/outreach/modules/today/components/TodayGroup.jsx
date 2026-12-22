import { Card } from 'src/components/ui/card'
import TodayItem from './TodayItem'

/** A titled card of things that need a person today. */
export default function TodayGroup({ group: g }) {
  return (
    <Card className='p-4'>
      <div className='mb-2 flex flex-wrap items-baseline justify-between gap-2'>
        <h3 className='text-sm font-semibold'>
          {g.title} <span className='text-muted'>{g.items.length}</span>
        </h3>
        <span className='text-xs text-muted'>{g.hint}</span>
      </div>
      {g.items.length ? g.items.map((i, idx) => <TodayItem key={`${i.name}-${idx}`} item={i} />) : <p className='text-sm text-muted'>Nothing here.</p>}
    </Card>
  )
}
