import { useState } from 'react'
import { Button } from 'src/components/ui/button'
import { Card } from 'src/components/ui/card'
import { Input } from 'src/components/ui/input'
import { useCreatePerson } from '../hooks'
import { ROLES, selectCls } from './styles'

const BLANK = { name: '', email: '', password: '', role: 'marketer' }

export default function AddPersonForm() {
  const [form, setForm] = useState(BLANK)
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))
  const create = useCreatePerson(() => setForm(BLANK))
  return (
    <Card className='p-4'>
      <h3 className='mb-2 text-sm font-semibold'>Add a person</h3>
      <div className='flex flex-wrap items-center gap-2'>
        <Input className='w-44' placeholder='Name' value={form.name} onChange={set('name')} />
        <Input className='w-56' type='email' placeholder='Email' value={form.email} onChange={set('email')} />
        <Input className='w-56' type='password' placeholder='Temporary password (12+)' value={form.password} onChange={set('password')} />
        <select className={selectCls} value={form.role} onChange={set('role')}>
          {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
        <Button disabled={create.isPending} onClick={() => create.mutate({ method: 'POST', path: '/users', body: form })}>Create</Button>
      </div>
      <p className='mt-2 text-xs text-muted'>Deactivating someone or changing their password signs them out everywhere.</p>
    </Card>
  )
}
