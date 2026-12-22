import Link from 'next/link'
import { Button } from 'src/components/ui/button'
import { Card } from 'src/components/ui/card'
import OutreachShell from '../OutreachShell'
import { outreachDownload, useOutreachQuery } from '../outreachApi'
import { Chip, notifyError } from '../ui'

const GATES = [['quotes', 'Founder quotes approved by Phil'], ['safety', 'Child-safety wording approved'], ['refund', 'Refund wording approved']]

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
          {(lib.data || []).map(d => (
            <Card key={d.file} className='flex flex-col gap-2 p-4'>
              <h3 className='text-sm font-semibold'>{d.title}</h3>
              <p className='text-xs text-muted'>{d.use}</p>
              <div><Chip tone='neutral'>{d.when}</Chip></div>
              <div className='mt-auto pt-1'>
                <Button size='sm' variant='outline' onClick={() => openFile(d.file)}>{d.file.endsWith('.pdf') ? 'Open PDF' : 'Download'}</Button>
              </div>
            </Card>
          ))}
        </div>
        {g && plan.data ? (
          <Card className='p-4'>
            <h3 className='mb-2 text-sm font-semibold'>Before Day 1</h3>
            {GATES.map(([k, l]) => (
              <div key={k} className='flex items-center justify-between border-t border-border py-2 text-sm'>
                <b>{l}</b>
                <Chip tone={g[k] ? 'success' : 'danger'}>{g[k] ? 'open' : 'closed'}</Chip>
              </div>
            ))}
            <p className='mt-2 text-xs text-muted'>Day 1 should be a Tuesday after Phil approves. Planned start: {plan.data.startDate}.</p>
          </Card>
        ) : null}
        {days.map(d => {
          const list = items.filter(i => i.day === d)
          return (
            <Card key={d} className='p-4'>
              <h3 className='mb-2 text-sm font-semibold'>Day {d} · {list[0].date}</h3>
              {list.map((i, idx) => (
                <div key={`${i.outlet}-${idx}`} className='flex items-center justify-between gap-3 border-t border-border py-2'>
                  <div className='min-w-0'>
                    <b className='text-sm'>{i.outlet}</b>{' '}
                    <span className='text-sm text-muted'>{String(i.task).replace('_', ' ')}, template {i.template}</span>
                  </div>
                  <div className='flex flex-wrap items-center gap-2'>
                    {i.status ? <Chip status={i.status}>{i.status}</Chip> : null}
                    {(i.missing || []).map(m => <Chip key={m} tone='warning'>{`needs ${m}`}</Chip>)}
                    {i.outletId ? (
                      <Button size='sm' variant='outline' asChild>
                        <Link href={`/apps/outreach/prospects/${encodeURIComponent(i.outletId)}`}>Open</Link>
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </Card>
          )
        })}
      </div>
    </OutreachShell>
  )
}
