import { useState } from 'react'
import { Button } from 'src/components/ui/button'
import { Input } from 'src/components/ui/input'
import { Hint, Panel } from './FormBits'

/** For messages sent outside the system (an Instagram DM, a web form). `onLog(note)` resolves truthy when saved. */
export default function LogTouchPanel({ manual, busy, onLog }) {
  const [note, setNote] = useState('')
  const log = async () => {
    const r = await onLog(note)
    if (r) setNote('')
  }
  return (
    <Panel title={manual ? '2. You send it, then log it' : 'Sent it another way?'}>
      <Hint>{manual ? 'Instagram does not allow automated cold DMs, so a person sends it from the NetQwix account. No links in a first DM.' : 'For example a form on their site. Logging starts the follow-up clock.'}</Hint>
      <div className='mt-2 flex flex-wrap gap-2'>
        <Input className='min-w-[260px] flex-1' placeholder="What you sent, e.g. 'DM sent from NetQwix account'" value={note} onChange={e => setNote(e.target.value)} />
        <Button variant='outline' onClick={log} disabled={busy}>I sent it: log it</Button>
      </div>
    </Panel>
  )
}
