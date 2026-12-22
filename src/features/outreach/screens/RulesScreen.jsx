import { Button } from 'src/components/ui/button'
import { Card } from 'src/components/ui/card'
import OutreachShell from '../OutreachShell'
import { useOutreachUser } from '../OutreachGate'
import { useOutreachMutation, useOutreachQuery } from '../outreachApi'
import { Chip, fmtDate, notify, notifyError } from '../ui'

const GATES = [['quotes', 'Founder quotes approved by Phil'], ['safety', 'Child-safety wording approved'], ['refund', 'Refund wording approved']]
const Panel = ({ title, children }) => (
  <Card className='p-4'>
    <h3 className='mb-2 text-sm font-semibold'>{title}</h3>
    <div className='grid gap-1 text-sm'>{children}</div>
  </Card>
)

export default function RulesScreen() {
  const { can } = useOutreachUser()
  const cfg = useOutreachQuery('/config')
  const sup = useOutreachQuery('/suppressions')
  const sch = useOutreachQuery('/scheduler/status')
  const run = useOutreachMutation({
    onSuccess: r => notify(`Sent ${r.queue ? r.queue.sent : 0}, waiting ${r.queue ? r.queue.waiting : 0}, read ${r.poll ? r.poll.replies : 0} replies.`),
    onError: notifyError
  })
  const c = cfg.data
  const last = sch.data?.last
  const err = cfg.error || sup.error

  return (
    <OutreachShell title='Rules and gates' subtitle='The guard rails the system enforces. They cannot be switched off from this page.'>
      {err ? <p className='text-sm text-danger-fg'>{err.message}</p> : null}
      {!c ? <p className='text-sm text-muted'>Loading…</p> : (
        <div className='grid gap-4'>
          <Panel title='Launch gates'>
            {GATES.map(([k, l]) => (
              <div key={k} className='flex items-center justify-between border-t border-border py-2'>
                <span>{l}</span>
                <Chip tone={c.gates[k] ? 'success' : 'danger'}>{c.gates[k] ? 'open' : 'closed'}</Chip>
              </div>
            ))}
            <p className='text-xs text-muted'>Set by the person who runs the server (GATE_* settings), after Phil approves each item.</p>
          </Panel>
          <Panel title='Sending limits'>
            <div>Email driver: <Chip tone='neutral'>{c.emailDriver}</Chip></div>
            <div>New pitches per day: {c.limits.maxNewPitchesPerDay}</div>
            <div>Cooldown per outlet: {c.limits.cooldownDays} days</div>
            <div>Maximum touches per outlet: {c.limits.maxTouches}</div>
            <div>Send window (recipient local time): {c.limits.window[0]}:00 to {c.limits.window[1]}:00, weekdays {c.limits.sendWeekdays} (0 = Sunday)</div>
          </Panel>
          <Panel title='Scheduler'>
            {sch.data ? (
              <>
                <div className='flex flex-wrap items-center gap-2'>
                  Automatic sending: <Chip tone={sch.data.enabled ? 'success' : 'warning'}>{sch.data.enabled ? 'on' : 'off'}</Chip>
                  {can('approver') ? <Button size='sm' variant='outline' disabled={run.isPending} onClick={() => run.mutate({ method: 'POST', path: '/scheduler/run' })}>Run a pass now</Button> : null}
                </div>
                {!sch.data.enabled ? <p className='text-xs text-muted'>The automatic scheduler is off (SCHEDULER_ENABLED=false). Queued emails only go out when someone presses Run a pass now.</p> : null}
                {last ? (
                  <p className='text-xs text-muted'>
                    {`Last pass ${fmtDate(last.at)}: `}
                    {last.queue ? `sent ${last.queue.sent}, waiting ${last.queue.waiting}, returned to review ${last.queue.returned}` : 'no queue result'}
                    {last.poll ? `; inbox: ${last.poll.replies} replies, ${last.poll.bounces} bounces` : ''}
                    {last.error ? ` · ${last.error}` : ''}
                  </p>
                ) : null}
              </>
            ) : <span className='text-muted'>Loading…</span>}
          </Panel>
          <Panel title='AI'>
            <div>Configured: <Chip tone={c.aiConfigured ? 'success' : 'danger'}>{c.aiConfigured ? 'yes' : 'no'}</Chip></div>
            <div>Draft model: {c.models.draft}</div>
            <div>Classify model: {c.models.classify}</div>
            <div>Approved founder quotes: {c.approvedQuotes}</div>
          </Panel>
          <Panel title='Suppression list (never email)'>
            {sup.data?.length ? sup.data.map(s => <div key={s._id || s.email}>{s.email} <Chip tone='neutral'>{s.reason}</Chip></div>) : <span className='text-muted'>Empty.</span>}
          </Panel>
        </div>
      )}
    </OutreachShell>
  )
}
