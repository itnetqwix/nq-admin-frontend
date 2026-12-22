import { useState } from 'react'
import { Button } from 'src/components/ui/button'
import { selectCls } from 'src/features/outreach/components'
import { cn } from 'src/lib/cn'
import { Hint, Label, Panel } from './FormBits'

export const PREP_TEMPLATES = [['A', 'A Main pitch'], ['B', 'B Expert spotlight'], ['F', 'F Ad enquiry'], ['G', 'G Newsletter rate card'], ['J', 'J Instagram DM text']]

/** Start the prep agent for this outlet. `blockedReason` (when set) disables it and is shown. */
export default function AgentPrepPanel({ blockedReason, busy, onStart }) {
  const [tpl, setTpl] = useState('A')
  return (
    <Panel title='Prepare a draft with an agent'>
      <Label>Template</Label>
      <select className={cn(selectCls, 'w-full')} value={tpl} onChange={e => setTpl(e.target.value)} disabled={Boolean(blockedReason)}>
        {PREP_TEMPLATES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      <Hint>{blockedReason || 'The agent reads a recent piece, proposes a personal line and saves a draft. You read the piece and confirm the line before anything can be approved.'}</Hint>
      <Button className='mt-3' disabled={Boolean(blockedReason) || busy} onClick={() => onStart(tpl)}>{busy ? 'Starting…' : 'Start'}</Button>
    </Panel>
  )
}
