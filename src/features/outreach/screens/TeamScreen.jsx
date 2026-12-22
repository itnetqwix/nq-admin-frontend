import { useState } from 'react'
import { Button } from 'src/components/ui/button'
import { Card } from 'src/components/ui/card'
import { Input } from 'src/components/ui/input'
import OutreachShell from '../OutreachShell'
import { useOutreachUser } from '../OutreachGate'
import { useOutreachMutation, useOutreachQuery } from '../outreachApi'
import { Empty, fmtDate, notify, notifyError } from '../ui'

const ROLES = ['viewer', 'marketer', 'approver', 'admin']
const th = 'px-3 py-2 text-left text-xs font-medium text-muted'
const td = 'px-3 py-2 text-sm'
const selectCls = 'h-9 rounded-md border border-border bg-card px-2 text-sm text-foreground'

export default function TeamScreen() {
  const { can } = useOutreachUser()
  return (
    <OutreachShell title='Team' subtitle='Viewers read. Marketers draft and log. Approvers approve, queue and send. Admins manage people.'>
      {can('admin') ? <People /> : <Empty title='Only admins manage people' description='Ask an outreach admin to change roles or add someone.' />}
    </OutreachShell>
  )
}

function People() {
  const users = useOutreachQuery('/users')
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'marketer' })
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))
  const patch = useOutreachMutation({ onError: notifyError })
  const create = useOutreachMutation({
    onSuccess: () => {
      notify('Account created. Share the password privately.')
      setForm({ name: '', email: '', password: '', role: 'marketer' })
    },
    onError: notifyError
  })
  const edit = (u, body) => patch.mutate({ method: 'PATCH', path: `/users/${u._id}`, body })

  return (
    <div className='grid gap-4'>
      {users.error ? <p className='text-sm text-danger-fg'>{users.error.message}</p> : null}
      <Card className='overflow-x-auto'>
        <table className='w-full'>
          <thead><tr>{['Name', 'Email', 'Role', 'Active', 'Last sign-in'].map(h => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>
            {(users.data || []).map(u => (
              <tr key={u._id} className='border-t border-border'>
                <td className={td}>{u.name}</td>
                <td className={td}>{u.email}</td>
                <td className={td}>
                  <select className={selectCls} value={u.role} onChange={e => edit(u, { role: e.target.value })}>
                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </td>
                <td className={td}><Button size='sm' variant='outline' onClick={() => edit(u, { active: !u.active })}>{u.active ? 'Active: deactivate' : 'Off: activate'}</Button></td>
                <td className={td}>{fmtDate(u.lastLoginAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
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
    </div>
  )
}
