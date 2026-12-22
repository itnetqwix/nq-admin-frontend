import { Button } from 'src/components/ui/button'
import { safeUrl } from 'src/features/outreach/lib'

/** True when an agent wrote the personal line and nobody has confirmed it yet. */
export const needsLineConfirm = m => m.personalLineSource === 'agent' && !m.personalLineConfirmedBy
export const LINE_CONFIRM_REASON = 'The personal line was written by an agent. Open the piece, read it, then confirm.'

/** Notice for agent-written drafts: where the evidence is and the confirm button. Renders nothing for human drafts. */
export default function AgentLineNotice({ m, canConfirm, busy, onConfirm }) {
  if (m.personalLineSource !== 'agent') return null
  const href = safeUrl(m.personalLineEvidenceUrl)
  const confirmed = Boolean(m.personalLineConfirmedBy)
  return (
    <div className='mb-4 rounded-lg border border-warning-border bg-warning-bg px-3 py-2 text-sm text-warning-fg'>
      <div className='font-semibold'>Written by an agent</div>
      <p>
        The personal line in this draft was written by an agent, not a person.{' '}
        {href ? <a href={href} target='_blank' rel='noopener noreferrer' className='underline'>Open the piece it relies on</a> : 'No usable link to the piece was recorded.'}
      </p>
      {confirmed ? (
        <p className='mt-1 font-medium'>Confirmed by {String(m.personalLineConfirmedBy)}</p>
      ) : canConfirm ? (
        <Button className='mt-2' size='sm' variant='outline' disabled={busy} onClick={onConfirm}>I opened the piece and read it</Button>
      ) : (
        <p className='mt-1'>Waiting for a person to confirm it.</p>
      )}
    </div>
  )
}
