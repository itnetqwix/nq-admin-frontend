import { useRouter } from 'next/router'
import { Button } from 'src/components/ui/button'
import { Sheet, SheetContent } from 'src/components/ui/sheet'
import { Chip, ReadyCell } from 'src/features/outreach/components'
import ExternalLink from './ExternalLink'

/** Quick-view side sheet for one prospect. Closed when `o` is null. */
export default function ProspectPanel({ o, onClose }) {
  const router = useRouter()
  return (
    <Sheet open={Boolean(o)} onOpenChange={x => !x && onClose()}>
      <SheetContent side='right' className='w-[min(420px,100vw)] overflow-y-auto border-l border-border bg-card p-5 text-foreground'>
        {o ? (
          <div className='space-y-3'>
            <h3 className='text-base font-semibold'>{o.name}</h3>
            <div className='flex flex-wrap gap-1.5'>
              <Chip tone='neutral'>{o.channel || 'other'}</Chip>
              <Chip status={o.status}>{o.status}</Chip>
              <ReadyCell missing={o.missing} />
            </div>
            {o.whyFit ? <p className='text-sm'><b>Why it fits: </b>{o.whyFit}</p> : null}
            {o.pitchAngle ? <p className='text-sm'><b>Angle: </b>{o.pitchAngle}</p> : null}
            {o.caution ? <div className='rounded-md border border-warning-border bg-warning-bg p-2 text-sm text-warning-fg'>{o.caution}</div> : null}
            <div className='flex gap-3 text-sm'>
              <ExternalLink href={o.advertiseUrl}>Advertise page</ExternalLink>
              <ExternalLink href={o.contactUrl}>Contact page</ExternalLink>
            </div>
            <div className='flex gap-2'>
              <Button onClick={() => router.push(`/apps/outreach/prospects/${o._id}`)}>Open full record</Button>
              <Button variant='outline' onClick={onClose}>Close</Button>
            </div>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
