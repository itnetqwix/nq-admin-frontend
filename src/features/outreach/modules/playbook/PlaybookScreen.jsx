import { outreachDownload, useOutreachQuery } from 'src/features/outreach/api'
import { notifyError } from 'src/features/outreach/lib'
import { OutreachShell } from 'src/features/outreach/shell'
import GatesCard from './components/GatesCard'
import LibraryCard from './components/LibraryCard'
import PlanDay from './components/PlanDay'

export default function PlaybookScreen() {
  const lib = useOutreachQuery('/library')
  const plan = useOutreachQuery('/runplan')
  const cfg = useOutreachQuery('/config')
  const openFile = async f => {
    try {
      await outreachDownload(`/library/${encodeURIComponent(f)}`, f, { open: f.endsWith('.pdf') })
    } catch (e) {
      notifyError(e)
    }
  }
  const err = lib.error || plan.error || cfg.error
  const items = plan.data?.items || []
  const days = [...new Set(items.map(i => i.day))].sort((a, b) => a - b)
  const g = cfg.data?.gates

  return (
    <OutreachShell title='Playbook and plan' subtitle='The PDFs, the sheet and the day-by-day plan, all in one place.'>
      {err ? <p className='text-sm text-danger-fg'>{err.message}</p> : null}
      <div className='grid gap-4'>
        <div className='grid gap-3 md:grid-cols-2 xl:grid-cols-3'>
          {(lib.data || []).map(d => <LibraryCard key={d.file} d={d} onOpen={openFile} />)}
        </div>
        {g && plan.data ? <GatesCard gates={g} startDate={plan.data.startDate} /> : null}
        {days.map(d => <PlanDay key={d} day={d} list={items.filter(i => i.day === d)} />)}
      </div>
    </OutreachShell>
  )
}
