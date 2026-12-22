import { Card } from 'src/components/ui/card'
import OutreachShell from '../OutreachShell'
import { useOutreachQuery } from '../outreachApi'
import { Chip, Empty, fmtDate, safeUrl } from '../ui'

const Row = ({ name, ok }) => (
  <div className='flex items-center justify-between border-t border-border py-2 text-sm'>
    <b>{name}</b>
    <Chip tone={ok ? 'success' : 'danger'}>{ok ? 'connected' : 'not connected'}</Chip>
  </div>
)

export default function SocialScreen() {
  const st = useOutreachQuery('/social/status')
  const posts = useOutreachQuery('/social/posts')
  const err = st.error || posts.error
  const list = posts.data || []
  return (
    <OutreachShell title='Our Instagram and Facebook' subtitle='Every post on the NetQwix accounts, with its numbers, in one place.'>
      {err ? <p className='text-sm text-danger-fg'>{err.message}</p> : null}
      {!st.data ? <p className='text-sm text-muted'>Loading…</p> : (
        <div className='grid gap-4'>
          <Card className='p-4'>
            <Row name='Instagram (NetQwix professional account)' ok={st.data.instagram.connected} />
            <Row name='Facebook Page' ok={st.data.facebook.connected} />
            {st.data.needs.length ? (
              <p className='mt-2 text-xs text-muted'>To connect, the person who runs the server sets: {st.data.needs.join(', ')}. Meta only shares numbers for accounts we own, so this page cannot show other people&apos;s posts.</p>
            ) : null}
          </Card>
          {list.length ? (
            <div className='grid gap-3 md:grid-cols-2 xl:grid-cols-3'>
              {list.map(p => (
                <Card key={p._id || p.permalink} className='grid gap-2 p-4'>
                  <div><Chip tone='neutral'>{p.platform}</Chip></div>
                  <div className='text-xs text-muted'>{fmtDate(p.publishedAt)}</div>
                  <p className='whitespace-pre-wrap text-sm'>{(p.caption || '').slice(0, 140)}</p>
                  <div className='text-sm'>{p.likes ?? 0} likes · {p.comments ?? 0} comments</div>
                  {safeUrl(p.permalink) ? <a className='text-sm underline' href={safeUrl(p.permalink)} target='_blank' rel='noopener noreferrer'>Open post</a> : null}
                </Card>
              ))}
            </div>
          ) : (
            <Empty title='No posts synced yet.' description="Once connected, every Instagram and Facebook post appears here with likes, comments and reach. Placements on other people's pages are tracked with tracked links instead." />
          )}
        </div>
      )}
    </OutreachShell>
  )
}
