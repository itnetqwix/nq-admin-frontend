import { Card } from 'src/components/ui/card'
import { Chip } from 'src/features/outreach/components'
import { fmtDate, safeUrl } from 'src/features/outreach/lib'

export default function PostCard({ p }) {
  return (
    <Card className='grid gap-2 p-4'>
      <div><Chip tone='neutral'>{p.platform}</Chip></div>
      <div className='text-xs text-muted'>{fmtDate(p.publishedAt)}</div>
      <p className='whitespace-pre-wrap text-sm'>{(p.caption || '').slice(0, 140)}</p>
      <div className='text-sm'>{p.likes ?? 0} likes · {p.comments ?? 0} comments</div>
      {safeUrl(p.permalink) ? <a className='text-sm underline' href={safeUrl(p.permalink)} target='_blank' rel='noopener noreferrer'>Open post</a> : null}
    </Card>
  )
}
