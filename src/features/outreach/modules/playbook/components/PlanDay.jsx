import Link from 'next/link'
import { Button } from 'src/components/ui/button'
import { Card } from 'src/components/ui/card'
import { Chip } from 'src/features/outreach/components'

/** One day of the run plan: what to do with which outlet. */
export default function PlanDay({ day, list }) {
  return (
    <Card className='p-4'>
      <h3 className='mb-2 text-sm font-semibold'>Day {day} · {list[0].date}</h3>
      {list.map((i, idx) => (
        <div key={`${i.outlet}-${idx}`} className='flex items-center justify-between gap-3 border-t border-border py-2'>
          <div className='min-w-0'>
            <b className='text-sm'>{i.outlet}</b>{' '}
            <span className='text-sm text-muted'>{String(i.task).replace('_', ' ')}, template {i.template}</span>
          </div>
          <div className='flex flex-wrap items-center gap-2'>
            {i.status ? <Chip status={i.status}>{i.status}</Chip> : null}
            {(i.missing || []).map(m => <Chip key={m} tone='warning'>{`needs ${m}`}</Chip>)}
            {i.outletId ? (
              <Button size='sm' variant='outline' asChild>
                <Link href={`/apps/outreach/prospects/${encodeURIComponent(i.outletId)}`}>Open</Link>
              </Button>
            ) : null}
          </div>
        </div>
      ))}
    </Card>
  )
}
