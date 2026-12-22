import { Button } from 'src/components/ui/button'
import { notify } from 'src/features/outreach/lib'
import { useOutreachUser } from 'src/features/outreach/shell'
import { LINE_CONFIRM_REASON, needsLineConfirm } from './AgentLineNotice'

/** Save / approve / queue / send buttons. Which ones show depends on status, template and role. */
export default function DraftActions({ m, body, disabled, save, call, act }) {
  const { can } = useOutreachUser()
  const isDm = m.template === 'J'
  const lineBlocked = needsLineConfirm(m)
  return (
    <div className='mt-3 flex flex-wrap gap-2'>
      <Button variant='outline' disabled={disabled} onClick={() => act(async () => { await save(); notify('Saved and re-checked.') })}>Save edits</Button>
      {can('approver') ? (
        <Button disabled={disabled || lineBlocked} title={lineBlocked ? LINE_CONFIRM_REASON : undefined} onClick={() => act(async () => { await save(); await call('POST', `/drafts/${m._id}/approve`, {}); notify('Approved.') })}>Approve</Button>
      ) : null}
      {can('approver') && m.status === 'queued' ? (
        <Button variant='outline' disabled={disabled} onClick={() => act(async () => { await call('POST', `/drafts/${m._id}/unqueue`, {}); notify('Removed from the queue.') })}>Remove from queue</Button>
      ) : null}
      {!isDm && can('approver') && m.status === 'approved' ? (
        <Button disabled={disabled} onClick={() => act(async () => { await call('POST', `/drafts/${m._id}/queue`, {}); notify('Queued. It sends automatically inside the allowed window.') })}>Queue to send</Button>
      ) : null}
      {isDm ? (
        <Button variant='outline' disabled={disabled} onClick={() => act(async () => { await navigator.clipboard.writeText(body); notify('Copied. Send it by hand, then log it on the prospect.') })}>Copy text</Button>
      ) : can('approver') ? (
        <Button
          variant='destructive'
          disabled={disabled || lineBlocked}
          onClick={() => act(async () => {
            const r = await call('POST', `/drafts/${m._id}/send`)
            notify(r.dryRun ? 'Dry-run: recorded as sent, nothing was emailed.' : 'Sent.')
          })}
        >
          Send
        </Button>
      ) : null}
      {lineBlocked ? <p className='w-full text-xs text-warning-fg'>{LINE_CONFIRM_REASON}</p> : null}
    </div>
  )
}
