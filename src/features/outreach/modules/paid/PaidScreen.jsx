import { useState } from 'react'
import Link from 'next/link'
import { AdminLoadingState } from 'src/components/admin/AdminLoadingState'
import AdminEmptyState from 'src/components/admin/AdminEmptyState'
import { Button } from 'src/components/ui/button'
import { useOutreachQuery } from 'src/features/outreach/api'
import { Empty, Notice } from 'src/features/outreach/components'
import { OutreachShell, useOutreachUser } from 'src/features/outreach/shell'
import BestValue from './components/BestValue'
import PlacementDialog from './components/PlacementDialog'
import QuoteTable from './components/QuoteTable'

function Paid() {
  const { can } = useOutreachUser()
  const [editing, setEditing] = useState(null)
  const q = useOutreachQuery('/placements')
  if (q.isLoading) return <AdminLoadingState message='Loading placements…' />
  if (q.error) return <AdminEmptyState title='Could not load placements' description={q.error.message} actionLabel='Try again' onAction={() => q.refetch()} />
  const rows = Array.isArray(q.data) ? q.data : []
  const ranked = rows.filter(p => p.cpm != null && p.proofReceived).sort((a, b) => a.cpm - b.cpm)
  return (
    <>
      <Notice>The test budget is not set yet. Phil sets it before anything is booked.</Notice>
      {ranked.length ? <BestValue ranked={ranked} /> : null}
      {rows.length ? (
        <QuoteTable rows={rows} canEdit={can('approver')} onEdit={setEditing} />
      ) : (
        <div>
          <Empty title='No quotes yet.' description='When an outlet sends a rate card, open the prospect and choose Save rate card.' />
          <div className='mt-2 text-center'>
            <Button variant='outline' asChild><Link href='/apps/outreach/prospects'>Go to Prospects</Link></Button>
          </div>
        </div>
      )}
      {editing ? <PlacementDialog key={editing._id} p={editing} onClose={() => setEditing(null)} /> : null}
    </>
  )
}

export default function PaidScreen() {
  return (
    <OutreachShell title='Paid placements' subtitle='Quotes, bookings and results. Only quotes with proof of reach and a paid label can be booked.'>
      <Paid />
    </OutreachShell>
  )
}
