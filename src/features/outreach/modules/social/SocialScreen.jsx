import { useOutreachQuery } from 'src/features/outreach/api'
import { Empty } from 'src/features/outreach/components'
import { OutreachShell } from 'src/features/outreach/shell'
import AccountStatus from './components/AccountStatus'
import PostCard from './components/PostCard'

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
          <AccountStatus status={st.data} />
          {list.length ? (
            <div className='grid gap-3 md:grid-cols-2 xl:grid-cols-3'>
              {list.map(p => <PostCard key={p._id || p.permalink} p={p} />)}
            </div>
          ) : (
            <Empty title='No posts synced yet.' description="Once connected, every Instagram and Facebook post appears here with likes, comments and reach. Placements on other people's pages are tracked with tracked links instead." />
          )}
        </div>
      )}
    </OutreachShell>
  )
}
