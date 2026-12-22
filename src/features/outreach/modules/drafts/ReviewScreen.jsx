import { useState } from 'react'
import AdminTabs from 'src/components/admin/AdminTabs'
import { AdminLoadingState } from 'src/components/admin/AdminLoadingState'
import AdminEmptyState from 'src/components/admin/AdminEmptyState'
import { useOutreachQuery } from 'src/features/outreach/api'
import { Empty } from 'src/features/outreach/components'
import { OutreachShell } from 'src/features/outreach/shell'
import DraftTable from './components/DraftTable'

const TABS = [
  ['all', 'All'],
  ['needs_review', 'Needs review'],
  ['blocked', 'Blocked'],
  ['approved', 'Approved'],
  ['sent', 'Sent']
]

function Drafts() {
  const [tab, setTab] = useState('all')
  const q = useOutreachQuery('/drafts')
  if (q.isLoading) return <AdminLoadingState message='Loading drafts…' />
  if (q.error) return <AdminEmptyState title='Could not load drafts' description={q.error.message} actionLabel='Try again' onAction={() => q.refetch()} />
  const rows = Array.isArray(q.data) ? q.data : []
  const shown = rows.filter(m => tab === 'all' || m.status === tab)
  const tabs = TABS.map(([value, label]) => ({
    value,
    label: `${label} (${value === 'all' ? rows.length : rows.filter(m => m.status === value).length})`
  }))
  return (
    <>
      <AdminTabs value={tab} onChange={setTab} tabs={tabs} />
      {shown.length ? <DraftTable rows={shown} /> : <Empty title='Nothing here.' description='Open a prospect and choose Draft with AI.' />}
    </>
  )
}

export default function ReviewScreen() {
  return (
    <OutreachShell title='Review' subtitle='Every email is checked by the rules, then approved by a person.'>
      <Drafts />
    </OutreachShell>
  )
}
