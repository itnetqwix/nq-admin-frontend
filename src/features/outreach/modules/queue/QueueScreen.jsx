import { AdminLoadingState } from 'src/components/admin/AdminLoadingState'
import AdminEmptyState from 'src/components/admin/AdminEmptyState'
import { useOutreachQuery } from 'src/features/outreach/api'
import { Empty, Notice, RunPassButton, SettingsLink } from 'src/features/outreach/components'
import { describeLastPass } from 'src/features/outreach/lib'
import { OutreachShell, useOutreachUser } from 'src/features/outreach/shell'
import QueueTable from './components/QueueTable'

function Queue() {
  const queue = useOutreachQuery('/queue')
  const sched = useOutreachQuery('/scheduler/status')
  if (queue.isLoading || sched.isLoading) return <AdminLoadingState message='Loading the queue…' />
  const err = queue.error || sched.error
  if (err) return <AdminEmptyState title='Could not load the queue' description={err.message} />
  const rows = Array.isArray(queue.data) ? queue.data : []
  const last = sched.data?.last
  return (
    <>
      {!sched.data?.enabled ? (
        <Notice>Automatic sending is off. Queued emails only go out when someone presses Run a pass now. An outreach admin can turn it on from the <SettingsLink />.</Notice>
      ) : null}
      {last ? <p className='mb-3 text-xs text-muted'>{describeLastPass(last)}</p> : null}
      {rows.length ? <QueueTable rows={rows} /> : <Empty title='The queue is empty.' description='Approve a draft, then choose Queue to send.' />}
    </>
  )
}

function Actions() {
  const { can } = useOutreachUser()
  return can('approver') ? <RunPassButton pendingLabel='Running…' /> : null
}

export default function QueueScreen() {
  return (
    <OutreachShell
      title='Send queue'
      subtitle='Approved emails waiting for the right moment. The system sends them inside the allowed window; a person approved each one.'
    >
      <div className='mb-3 flex justify-end'>
        <Actions />
      </div>
      <Queue />
    </OutreachShell>
  )
}
