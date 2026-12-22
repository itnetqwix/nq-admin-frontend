import { useState } from 'react'
import { Button } from 'src/components/ui/button'
import { Input } from 'src/components/ui/input'
import { Hint, Panel } from './FormBits'

export default function RateCardPanel({ busy, onSave }) {
  const [rate, setRate] = useState({ amount: '', reach: '', proof: false })
  return (
    <Panel title='Got a rate card?'>
      <div className='flex flex-wrap items-center gap-2'>
        <Input className='w-32' type='number' placeholder='Quoted price' value={rate.amount} onChange={e => setRate(s => ({ ...s, amount: e.target.value }))} />
        <Input className='w-36' type='number' placeholder='Claimed reach' value={rate.reach} onChange={e => setRate(s => ({ ...s, reach: e.target.value }))} />
        <label className='flex items-center gap-1.5 text-sm'>
          <input type='checkbox' checked={rate.proof} onChange={e => setRate(s => ({ ...s, proof: e.target.checked }))} /> proof of reach seen
        </label>
        <Button variant='outline' onClick={() => onSave(rate)} disabled={busy}>Save rate card</Button>
      </div>
      <Hint>Quotes with proof of reach and a paid label are the only ones that can be booked.</Hint>
    </Panel>
  )
}
