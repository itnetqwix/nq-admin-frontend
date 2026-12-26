import { Button } from 'src/components/ui/button'
import { Card } from 'src/components/ui/card'
import { fmtDate } from 'src/features/outreach/lib'
import { ROLES, selectCls, td, th } from './styles'

export default function PeopleTable({ users, onEdit }) {
  return (
    <Card className='overflow-x-auto'>
      <table className='w-full'>
        <thead><tr>{['Name', 'Email', 'Role', 'Active', 'Last sign-in'].map(h => <th key={h} className={th}>{h}</th>)}</tr></thead>
        <tbody>
          {users.map(u => (
            <tr key={u._id} className='border-t border-border'>
              <td className={td}>{u.name}</td>
              <td className={td}>{u.email}</td>
              <td className={td}>
                <select className={selectCls} value={u.role} onChange={e => onEdit(u, { role: e.target.value })}>
                  {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </td>
              <td className={td}><Button size='sm' variant='outline' onClick={() => onEdit(u, { active: !u.active })}>{u.active ? 'Active: deactivate' : 'Off: activate'}</Button></td>
              <td className={td}>{fmtDate(u.lastLoginAt) || 'Not yet'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}
