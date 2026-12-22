import { useMemo, useState } from 'react'
import { AdminLoadingState } from 'src/components/admin/AdminLoadingState'
import { useOutreachQuery } from 'src/features/outreach/api'
import { Empty } from 'src/features/outreach/components'
import { OutreachShell, useOutreachUser } from 'src/features/outreach/shell'
import AddProspectDialog from './components/AddProspectDialog'
import CampaignDialog from './components/CampaignDialog'
import FilterBar from './components/FilterBar'
import ImportContactsDialog from './components/ImportContactsDialog'
import ProspectBoard from './components/ProspectBoard'
import ProspectPanel from './components/ProspectPanel'
import ProspectTable from './components/ProspectTable'
import ProspectToolbar from './components/ProspectToolbar'
import SelectionBar from './components/SelectionBar'
import { exportProspectsCsv, useMoveProspect, useProspectFilters, useRowSelection } from './hooks'

export default function ProspectsScreen() {
  return (
    <OutreachShell title='Prospects' subtitle='Outlets, newsletters, Instagram pages and creators'>
      <ProspectsBody />
    </OutreachShell>
  )
}

function ProspectsBody() {
  const { can } = useOutreachUser()
  const q = useOutreachQuery('/outlets')
  const all = useMemo(() => (Array.isArray(q.data) ? q.data : []), [q.data])
  const { f, set, rows, counts } = useProspectFilters(all)
  const { sel, toggle, toggleAll, clear, allOn } = useRowSelection(rows)
  const move = useMoveProspect()
  const [quick, setQuick] = useState(null)
  const [modal, setModal] = useState('') // add | import
  const [campIds, setCampIds] = useState([])

  if (q.isLoading) return <AdminLoadingState message='Loading prospects…' />
  if (q.error) return <Empty title='Could not load prospects' description={q.error.message} actionLabel='Try again' onAction={() => q.refetch()} />

  return (
    <div className='space-y-3'>
      <ProspectToolbar total={all.length} canWrite={can('marketer')} onExport={exportProspectsCsv} onImport={() => setModal('import')} onAdd={() => setModal('add')} />
      <FilterBar f={f} set={set} counts={counts} total={all.length} shown={rows.length} />
      {sel.size ? <SelectionBar count={sel.size} canWrite={can('marketer')} onCampaign={() => setCampIds([...sel])} onClear={clear} /> : null}

      {f.view === 'board' ? (
        <ProspectBoard rows={rows} canMove={can('marketer')} onOpen={setQuick} onMove={move} />
      ) : rows.length ? (
        <ProspectTable rows={rows} selected={sel} allSelected={allOn} onToggle={toggle} onToggleAll={toggleAll} onOpen={setQuick} />
      ) : (
        <Empty title='No prospects match.' description='Change the filters, or add one by hand.' />
      )}

      <ProspectPanel o={quick} onClose={() => setQuick(null)} />
      {modal === 'add' ? <AddProspectDialog open onClose={() => setModal('')} /> : null}
      {modal === 'import' ? <ImportContactsDialog open onClose={() => setModal('')} /> : null}
      {campIds.length ? <CampaignDialog ids={campIds} onClose={() => setCampIds([])} onDone={() => { clear(); setCampIds([]) }} /> : null}
    </div>
  )
}
