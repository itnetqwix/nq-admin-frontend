import { useState } from 'react'
import { Button } from 'src/components/ui/button'
import { Input } from 'src/components/ui/input'
import { safeUrl } from 'src/features/outreach/lib'
import ExternalLink from './ExternalLink'
import { Hint, Panel } from './FormBits'

const BLANK = { email: '', role: '', sourceUrl: '' }

/** Sourced contacts, plus a form to add one. `onAdd(contact)` resolves truthy when saved. */
export default function ContactsPanel({ contacts, manual, canWrite, busy, onAdd }) {
  const [contact, setContact] = useState(BLANK)
  const add = async () => {
    const r = await onAdd(contact)
    if (r) setContact(BLANK)
  }
  return (
    <Panel title='Contacts (each one sourced)'>
      {contacts.length ? (
        <table className='w-full text-sm'>
          <tbody>
            {contacts.map((c, i) => (
              <tr key={i} className='border-t border-border first:border-0'>
                <td className='py-1.5'>{c.email}</td>
                <td>{c.role || ''}</td>
                <td>{safeUrl(c.sourceUrl) ? <ExternalLink href={c.sourceUrl}>source</ExternalLink> : <span className='text-muted'>no source</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className='text-sm text-muted'>{manual ? 'Not needed for Instagram. Use the handle.' : "No contact yet. Add one printed on the outlet's own site."}</p>
      )}
      {canWrite ? (
        <>
          <div className='mt-3 flex flex-wrap gap-2'>
            <Input className='w-48' placeholder='name@outlet.com' value={contact.email} onChange={e => setContact(s => ({ ...s, email: e.target.value }))} />
            <Input className='w-36' placeholder='Role (optional)' value={contact.role} onChange={e => setContact(s => ({ ...s, role: e.target.value }))} />
            <Input className='min-w-[220px] flex-1' placeholder='URL of the page where it is printed' value={contact.sourceUrl} onChange={e => setContact(s => ({ ...s, sourceUrl: e.target.value }))} />
            <Button variant='outline' onClick={add} disabled={busy}>Add contact</Button>
          </div>
          <Hint>Only addresses printed on the outlet's own pages. Never guess an address.</Hint>
        </>
      ) : null}
    </Panel>
  )
}
