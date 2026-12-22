import { useState } from 'react'
import { AdminLoadingState } from 'src/components/admin/AdminLoadingState'
import AdminEmptyState from 'src/components/admin/AdminEmptyState'
import { Button } from 'src/components/ui/button'
import { useOutreachQuery } from 'src/features/outreach/api'
import { OutreachShell } from 'src/features/outreach/shell'
import InboxTabs from './components/InboxTabs'
import LogReplyDialog from './components/LogReplyDialog'
import ThreadList from './components/ThreadList'
import ThreadView from './components/ThreadView'
import TriageActions from './components/TriageActions'
import { FILTERS } from './filters'
import { useMarkHandled } from './hooks'

function Inbox() {
  const [tab, setTab] = useState('action')
  const [selId, setSelId] = useState(null)
  const [logOpen, setLogOpen] = useState(false)
  const q = useOutreachQuery('/replies')
  const handled = useMarkHandled()

  if (q.isLoading) return <AdminLoadingState message='Loading replies…' />
  if (q.error) return <AdminEmptyState title='Could not load the inbox' description={q.error.message} actionLabel='Try again' onAction={() => q.refetch()} />
  const rows = Array.isArray(q.data) ? q.data : []
  const shown = rows.filter(FILTERS[tab])
  const cur = shown.find(r => r._id === selId) || shown[0]

  return (
    <>
      <div className='mb-3 flex flex-wrap items-center justify-between gap-2'>
        <InboxTabs tab={tab} rows={rows} onTab={k => { setTab(k); setSelId(null) }} />
        <Button onClick={() => setLogOpen(true)}>Log a reply</Button>
      </div>
      <p className='mb-3 text-xs text-muted'>
        Every reply from every channel, labelled by the AI and by rule. Opt-outs are caught by rule and suppressed at once.
      </p>
      <div className='grid gap-3 lg:grid-cols-[280px_minmax(0,1fr)_280px]'>
        <ThreadList rows={shown} currentId={cur?._id} onSelect={setSelId} />
        <ThreadView reply={cur} />
        <TriageActions reply={cur} handling={handled.isPending} onHandled={r => handled.mutate({ method: 'POST', path: `/replies/${r._id}/handled`, body: {} })} />
      </div>
      <LogReplyDialog open={logOpen} onClose={() => setLogOpen(false)} />
    </>
  )
}

export default function InboxScreen() {
  return (
    <OutreachShell title='Inbox' subtitle='Replies from every channel, labelled and ready for a person to answer.'>
      <Inbox />
    </OutreachShell>
  )
}
