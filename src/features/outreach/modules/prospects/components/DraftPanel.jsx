import { useEffect, useState } from 'react'
import { Button } from 'src/components/ui/button'
import { areaCls, selectCls } from 'src/features/outreach/components'
import { cn } from 'src/lib/cn'
import { Hint, Label, Panel } from './FormBits'

const TEMPLATES = [['A', 'A Main pitch'], ['B', 'B Expert spotlight'], ['D', 'D Follow-up 1'], ['E', 'E Follow-up 2 (final)'], ['F', 'F Ad enquiry'], ['G', 'G Newsletter rate card'], ['J', 'J Instagram DM text'], ['M', 'M Directory listing'], ['N', 'N Source-service answer']]
const fullSelect = cn(selectCls, 'w-full')

/** "New draft" form: template, recipient and the required personal line. */
export default function DraftPanel({ manual, contacts, drafting, onDraft }) {
  const [tpl, setTpl] = useState('A')
  const [to, setTo] = useState('')
  const [pl, setPl] = useState('')
  useEffect(() => { if (!to && contacts[0]) setTo(contacts[0].email) }, [contacts, to])
  return (
    <Panel title={manual ? '1. Write the message' : 'New draft'}>
      {manual ? null : (
        <>
          <Label>Template</Label>
          <select className={fullSelect} value={tpl} onChange={e => setTpl(e.target.value)}>
            {TEMPLATES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <Label>To</Label>
          {contacts.length ? (
            <select className={fullSelect} value={to} onChange={e => setTo(e.target.value)}>
              {contacts.map((c, i) => <option key={i} value={c.email}>{c.email + (c.role ? ` (${c.role})` : '')}</option>)}
            </select>
          ) : (
            <div className='text-sm text-muted'>Add a sourced contact first.</div>
          )}
        </>
      )}
      <Label>Your personal line (required)</Label>
      <textarea className={areaCls} rows={3} value={pl} onChange={e => setPl(e.target.value)} placeholder='One true sentence about something they published in the last 90 days, written by you after reading it.' />
      <Hint>The AI cannot honestly claim it read their work, so you write this line. 20+ characters.</Hint>
      <Button className='mt-3' onClick={() => onDraft({ tpl, to, pl })} disabled={drafting}>{drafting ? 'Drafting...' : manual ? 'Write the DM text with AI' : 'Draft with AI'}</Button>
    </Panel>
  )
}
