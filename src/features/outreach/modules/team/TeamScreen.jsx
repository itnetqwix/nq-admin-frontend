import { useOutreachQuery } from 'src/features/outreach/api'
import { Empty } from 'src/features/outreach/components'
import { OutreachShell, useOutreachUser } from 'src/features/outreach/shell'
import AddPersonForm from './components/AddPersonForm'
import PeopleTable from './components/PeopleTable'
import { useEditPerson } from './hooks'

// The role is only known inside OutreachShell, so the check lives in a component rendered there.
function Team() {
  const { can } = useOutreachUser()
  return can('admin') ? <People /> : <Empty title='Only admins manage people' description='Ask an outreach admin to change roles or add someone.' />
}

export default function TeamScreen() {
  return (
    <OutreachShell title='Team' subtitle='Viewers read. Marketers draft and log. Approvers approve, queue and send. Admins manage people.'>
      <Team />
    </OutreachShell>
  )
}

function People() {
  const users = useOutreachQuery('/users')
  const edit = useEditPerson()
  return (
    <div className='grid gap-4'>
      {users.error ? <p className='text-sm text-danger-fg'>{users.error.message}</p> : null}
      <PeopleTable users={users.data || []} onEdit={edit} />
      <AddPersonForm />
    </div>
  )
}
