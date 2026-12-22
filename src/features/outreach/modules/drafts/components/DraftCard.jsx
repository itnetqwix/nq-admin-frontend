import Link from 'next/link'
import { Chip } from 'src/features/outreach/components'
import { fmtDate } from 'src/features/outreach/lib'

/** Breadcrumb links plus the status line at the top of a draft. */
export default function DraftCard({ m }) {
  return (
    <>
      <p className='mb-3 text-sm'>
        <Link href='/apps/outreach/review' className='text-accent hover:underline'>← Review</Link>
        {m.outletId ? (
          <>
            {' · '}
            <Link href={`/apps/outreach/prospects/${m.outletId}`} className='text-accent hover:underline'>{m.outlet ? m.outlet.name : 'outlet'}</Link>
          </>
        ) : null}
      </p>
      <div className='mb-4 flex flex-wrap items-center gap-2'>
        <Chip status={m.status}>{m.status}</Chip>
        {m.aiGenerated ? <Chip tone='neutral'>{`AI draft${m.editedByHuman ? ', edited' : ''}`}</Chip> : null}
        {m.approvedBy ? <span className='text-xs text-muted'>Approved by {m.approvedBy} {fmtDate(m.approvedAt)}</span> : null}
      </div>
    </>
  )
}
