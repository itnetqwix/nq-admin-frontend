import { useState } from 'react'
import { Button } from 'src/components/ui/button'
import { Input } from 'src/components/ui/input'
import { areaCls, selectCls } from 'src/features/outreach/components'
import { CHANNEL_LABEL } from 'src/features/outreach/lib'
import { buildRunInput, SCOUT_CHANNELS } from '../helpers'

/** Small run form for the brief and scout agents. Calls onRun(input) once the values pass the checks. */
export default function RunForm({ agent, disabled, busy, onRun }) {
  const [f, setF] = useState({ focus: '', brief: '', channel: '', region: '', count: 5 })
  const [err, setErr] = useState('')
  const set = k => e => setF(s => ({ ...s, [k]: e.target.value }))
  const submit = () => {
    const r = buildRunInput(agent, f)
    setErr(r.error || '')
    if (r.input) onRun(r.input)
  }
  const label = 'mt-2 mb-1 block text-xs font-semibold text-muted'
  return (
    <div>
      {agent === 'brief' ? (
        <>
          <label className={label}>Focus (optional)</label>
          <Input value={f.focus} onChange={set('focus')} placeholder='e.g. podcasts we have not contacted' />
        </>
      ) : (
        <>
          <label className={label}>What should it look for?</label>
          <textarea className={areaCls} rows={3} maxLength={400} value={f.brief} onChange={set('brief')} placeholder='e.g. golf coaching podcasts that take guest experts' />
          <div className='mt-2 grid grid-cols-3 gap-2'>
            <div>
              <label className={label}>Channel</label>
              <select className={`${selectCls} w-full`} value={f.channel} onChange={set('channel')}>
                <option value=''>Any</option>
                {SCOUT_CHANNELS.map(c => <option key={c} value={c}>{CHANNEL_LABEL[c] || c}</option>)}
              </select>
            </div>
            <div>
              <label className={label}>Region</label>
              <Input value={f.region} onChange={set('region')} placeholder='Optional' />
            </div>
            <div>
              <label className={label}>How many (1-8)</label>
              <Input type='number' min={1} max={8} value={f.count} onChange={set('count')} />
            </div>
          </div>
        </>
      )}
      {err ? <p className='mt-2 text-xs text-danger-fg' role='alert'>{err}</p> : null}
      <Button className='mt-3' disabled={disabled || busy} onClick={submit}>{busy ? 'Starting…' : 'Run'}</Button>
    </div>
  )
}
