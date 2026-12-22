import Link from 'next/link'
import { Button } from 'src/components/ui/button'
import { Chip, Empty } from 'src/features/outreach/components'
import { catTone } from '../filters'

/** The AI's read of the selected reply, with Open prospect and Mark handled. */
export default function TriageActions({ reply: cur, handling, onHandled }) {
  return (
    <div className='rounded-xl border border-border bg-card p-4'>
      {cur ? (
        <>
          <h3 className='mb-2 text-sm font-semibold'>AI read of this reply</h3>
          <div className='flex flex-wrap gap-1'>
            <Chip tone={catTone(cur.category)}>{cur.category}</Chip>
            {cur.viaRule ? <Chip tone='neutral'>by rule</Chip> : null}
          </div>
          <p className='mt-3 break-words text-sm'>{cur.summary}</p>
          <p className='mt-2 break-words text-sm'><b>Suggested: </b>{cur.suggestedAction}</p>
          <p className='mt-2 text-xs text-muted'>A person writes and sends the answer.</p>
          <div className='mt-3 flex flex-wrap items-center gap-2'>
            {cur.outletId ? (
              <Button size='sm' variant='outline' asChild>
                <Link href={`/apps/outreach/prospects/${cur.outletId}`}>Open prospect</Link>
              </Button>
            ) : null}
            {cur.handledAt ? (
              <span className='text-xs text-muted'>Handled by {cur.handledBy}</span>
            ) : (
              <Button size='sm' disabled={handling} onClick={() => onHandled(cur)}>Mark handled</Button>
            )}
          </div>
        </>
      ) : (
        <Empty title='Nothing selected' description='Pick a reply on the left.' />
      )}
    </div>
  )
}
