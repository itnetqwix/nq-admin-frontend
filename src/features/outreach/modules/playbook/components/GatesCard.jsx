import { Card } from 'src/components/ui/card'
import { Chip } from 'src/features/outreach/components'
import { GATES } from 'src/features/outreach/lib'

export default function GatesCard({ gates, startDate }) {
  return (
    <Card className='p-4'>
      <h3 className='mb-2 text-sm font-semibold'>Before Day 1</h3>
      {GATES.map(([k, l]) => (
        <div key={k} className='flex items-center justify-between border-t border-border py-2 text-sm'>
          <b>{l}</b>
          <Chip tone={gates[k] ? 'success' : 'danger'}>{gates[k] ? 'open' : 'closed'}</Chip>
        </div>
      ))}
      <p className='mt-2 text-xs text-muted'>Day 1 should be a Tuesday after Phil approves. Planned start: {startDate}.</p>
    </Card>
  )
}
