import { useRouter } from 'next/router'
import { AdminLoadingState } from 'src/components/admin/AdminLoadingState'
import AdminEmptyState from 'src/components/admin/AdminEmptyState'
import { Button } from 'src/components/ui/button'
import OutreachShell from '../OutreachShell'
import { useOutreachUser } from '../OutreachGate'
import { useOutreachMutation, useOutreachQuery } from '../outreachApi'
import { Chip, Empty, fmtDate, notify, notifyError } from '../ui'

function RunButton() {
  const run = useOutreachMutation({
    onSuccess: r => notify(`Sent ${r.queue ? r.queue.sent : 0}, waiting ${r.queue ? r.queue.waiting : 0}, read ${r.poll ? r.poll.replies : 0} replies.`),
    onError: notifyError
  })
  return (
    <Button variant='outline' disabled={run.isPending} onClick={() => run.mutate({ method: 'POST', path: '/scheduler/run' })}>
      {run.isPending ? 'Running…' : 'Run a pass now'}
    </Button>
  )
}

function Queue() {
  const router = useRouter()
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
        <div className='mb-3 rounded-lg border border-warning-border bg-warning-bg px-3 py-2 text-sm text-warning-fg'>
          The automatic scheduler is off (SCHEDULER_ENABLED=false). Queued emails only go out when someone presses Run a pass now.
        </div>
      ) : null}
      {last ? (
        <p className='mb-3 text-xs text-muted'>
          {`Last pass ${fmtDate(last.at)}: ${
            last.queue ? `sent ${last.queue.sent}, waiting ${last.queue.waiting}, returned to review ${last.queue.returned}` : 'no queue result'
          }${last.poll ? `; inbox: ${last.poll.replies} replies, ${last.poll.bounces} bounces` : ''}${last.error ? ` · ${last.error}` : ''}`}
        </p>
      ) : null}
      {rows.length ? (
        <div className='overflow-x-auto rounded-xl border border-border bg-card'>
          <table className='w-full text-left text-sm'>
            <thead className='border-b border-border text-xs text-muted'>
              <tr>
                {['Outlet', 'Subject', 'To', 'Time zone', 'Why not yet', ''].map(h => (
                  <th key={h} className='px-3 py-2 font-medium'>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(m => (
                <tr key={m._id} className='border-b border-border last:border-0'>
                  <td className='px-3 py-2'>{m.outletName}</td>
                  <td className='px-3 py-2'>{m.subject}</td>
                  <td className='px-3 py-2'>{m.toEmail}</td>
                  <td className='px-3 py-2'>{m.timezone}</td>
                  <td className='px-3 py-2'>
                    {(m.blockedReasons || []).map(r => (
                      <div key={r} className='text-xs text-muted'>{r}</div>
                    ))}
                    {m.status === 'sending' ? <Chip status='sending'>sending now</Chip> : null}
                  </td>
                  <td className='px-3 py-2 text-right'>
                    <Button size='sm' variant='outline' onClick={() => router.push(`/apps/outreach/review/${m._id}`)}>Open</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty title='The queue is empty.' description='Approve a draft, then choose Queue to send.' />
      )}
    </>
  )
}

function Actions() {
  const { can } = useOutreachUser()
  return can('approver') ? <RunButton /> : null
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
