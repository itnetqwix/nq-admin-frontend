import { useState } from 'react'
import { useRouter } from 'next/router'
import AdminTabs from 'src/components/admin/AdminTabs'
import { AdminLoadingState } from 'src/components/admin/AdminLoadingState'
import AdminEmptyState from 'src/components/admin/AdminEmptyState'
import OutreachShell from '../OutreachShell'
import { useOutreachQuery } from '../outreachApi'
import { Chip, Empty, fmtDate } from '../ui'

const TABS = [
  ['all', 'All'],
  ['needs_review', 'Needs review'],
  ['blocked', 'Blocked'],
  ['approved', 'Approved'],
  ['sent', 'Sent']
]

function Drafts() {
  const router = useRouter()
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
      {shown.length ? (
        <div className='overflow-x-auto rounded-xl border border-border bg-card'>
          <table className='w-full text-left text-sm'>
            <thead className='border-b border-border text-xs text-muted'>
              <tr>
                {['Outlet', 'Subject', 'Template', 'Status', 'Updated'].map(h => (
                  <th key={h} className='px-3 py-2 font-medium'>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map(m => (
                <tr
                  key={m._id}
                  tabIndex={0}
                  className='cursor-pointer border-b border-border last:border-0 hover:bg-hover'
                  onClick={() => router.push(`/apps/outreach/review/${m._id}`)}
                  onKeyDown={e => e.key === 'Enter' && router.push(`/apps/outreach/review/${m._id}`)}
                >
                  <td className='px-3 py-2'>{m.outletName}</td>
                  <td className='px-3 py-2'>{m.subject}</td>
                  <td className='px-3 py-2'>{m.template}</td>
                  <td className='px-3 py-2'>
                    <span className='flex flex-wrap gap-1'>
                      <Chip status={m.status}>{m.status}</Chip>
                      {m.dryRun ? <Chip tone='neutral'>dry-run</Chip> : null}
                    </span>
                  </td>
                  <td className='px-3 py-2 text-muted'>{fmtDate(m.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty title='Nothing here.' description='Open a prospect and choose Draft with AI.' />
      )}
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
