import { Input } from 'src/components/ui/input'
import { areaCls } from 'src/features/outreach/components'

const FIELD = 'mb-1 mt-3 block text-xs font-medium text-muted'

/** To / Subject / Body plus the notes under them. Children render under the notes (the action buttons). */
export default function DraftForm({ m, subject, body, locked, onSubject, onBody, children }) {
  const isDm = m.template === 'J'
  return (
    <div>
      <span className={FIELD}>To</span>
      <div className='text-sm'>
        {m.toEmail || <span className='text-muted'>{isDm ? 'Instagram DM: copy the text and send by hand' : 'no recipient'}</span>}
      </div>
      <label className={FIELD} htmlFor='draft-subject'>Subject</label>
      <Input id='draft-subject' value={subject} disabled={locked} onChange={e => onSubject(e.target.value)} />
      <label className={FIELD} htmlFor='draft-body'>Body</label>
      <textarea id='draft-body' rows={14} className={`${areaCls} disabled:opacity-60`} value={body} disabled={locked} onChange={e => onBody(e.target.value)} />
      <p className='mt-2 text-xs text-muted'>Personal line you supplied: {m.personalLine}</p>
      <p className='mt-1 break-all text-xs text-muted'>Tracked link: {m.trackedLink || 'none'}</p>
      {children}
    </div>
  )
}
