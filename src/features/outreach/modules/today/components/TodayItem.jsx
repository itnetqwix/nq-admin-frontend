import Link from 'next/link'
import { Button } from 'src/components/ui/button'
import { Chip } from 'src/features/outreach/components'
import { toAdminHref } from '../links'

/** One row inside a Today group: who, what, and a link to act on it. */
export default function TodayItem({ item: i }) {
  const href = toAdminHref(i.href)
  const missing = i.missing || []
  return (
    <div className='flex items-center justify-between gap-3 border-t border-border py-2'>
      <div className='flex min-w-0 flex-wrap items-center gap-2'>
        <b className='text-sm'>{i.name}</b>
        <span className='text-sm text-muted'>{i.detail || ''}</span>
        {i.tag ? <Chip status={i.tag}>{i.tag}</Chip> : null}
        {missing.map(m => <Chip key={m} tone='warning'>{`needs ${m}`}</Chip>)}
      </div>
      {href ? (
        <Button size='sm' variant='outline' asChild>
          <Link href={href}>{missing.length ? 'Fix' : 'Open'}</Link>
        </Button>
      ) : null}
    </div>
  )
}
