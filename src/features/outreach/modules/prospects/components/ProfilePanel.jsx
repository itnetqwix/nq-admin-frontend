import { useState } from 'react'
import { Button } from 'src/components/ui/button'
import { Input } from 'src/components/ui/input'
import { Hint, Panel } from './FormBits'

export default function ProfilePanel({ o, canWrite, busy, onSave }) {
  const [prof, setProf] = useState({ tz: o.timezone || '', handle: o.handle || o.instagram || '', followers: o.followers || '' })
  return (
    <Panel title='Profile'>
      <div className='flex flex-wrap items-center gap-2'>
        <span className='text-xs font-semibold text-muted'>Time zone</span>
        <Input className='w-48' value={prof.tz} onChange={e => setProf(s => ({ ...s, tz: e.target.value }))} disabled={!canWrite} />
        <span className='text-xs font-semibold text-muted'>Handle</span>
        <Input className='w-40' placeholder='@handle' value={prof.handle} onChange={e => setProf(s => ({ ...s, handle: e.target.value }))} disabled={!canWrite} />
        <Input className='w-32' type='number' placeholder='Followers' value={prof.followers} onChange={e => setProf(s => ({ ...s, followers: e.target.value }))} disabled={!canWrite} />
        {canWrite ? <Button variant='outline' onClick={() => onSave(prof)} disabled={busy}>Save</Button> : null}
      </div>
      <Hint>Time zone is an IANA name such as America/New_York. Emails only go out inside the sending hours set in Settings, by the clock there.</Hint>
    </Panel>
  )
}
