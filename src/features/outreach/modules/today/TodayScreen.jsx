import Link from 'next/link'
import { Button } from 'src/components/ui/button'
import { useOutreachQuery } from 'src/features/outreach/api'
import { OutreachShell } from 'src/features/outreach/shell'
import TodayBody from './components/TodayBody'

export default function TodayScreen() {
  const today = useOutreachQuery('/today')
  const cfg = useOutreachQuery('/config')
  const stats = useOutreachQuery('/stats')
  const t = today.data
  const c = cfg.data
  const s = stats.data
  const sub = t ? `${t.date}${t.planDay >= 1 ? ` · run plan day ${t.planDay}` : t.nextPlanDay ? ` · run plan starts ${t.nextPlanDay.date}` : ''}` : 'What needs a person today'

  return (
    <OutreachShell
      title='Today'
      subtitle={sub}
      actions={
        <Button variant='outline' size='sm' asChild>
          <Link href='/apps/outreach/playbook'>Open the plan</Link>
        </Button>
      }
    >
      {today.isError || cfg.isError || stats.isError ? <p className='text-sm text-danger-fg'>{(today.error || cfg.error || stats.error).message}</p> : null}
      {t && c && s ? <TodayBody t={t} c={c} s={s} /> : <p className='text-sm text-muted'>Loading…</p>}
    </OutreachShell>
  )
}
