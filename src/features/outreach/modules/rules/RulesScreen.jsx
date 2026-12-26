import { useOutreachQuery } from 'src/features/outreach/api'
import { OutreachShell, useOutreachUser } from 'src/features/outreach/shell'
import AiPanel from './components/AiPanel'
import LaunchGates from './components/LaunchGates'
import SchedulerPanel from './components/SchedulerPanel'
import SendingLimits from './components/SendingLimits'
import SuppressionList from './components/SuppressionList'

// The role is only known inside OutreachShell, so this is rendered there.
function Rules() {
  const { can } = useOutreachUser()
  const cfg = useOutreachQuery('/config')
  const sup = useOutreachQuery('/suppressions')
  const sch = useOutreachQuery('/scheduler/status')
  const c = cfg.data
  const err = cfg.error || sup.error

  return (
    <>
      {err ? <p className='text-sm text-danger-fg'>{err.message}</p> : null}
      {!c ? <p className='text-sm text-muted'>Loading…</p> : (
        <div className='grid gap-4'>
          <LaunchGates gates={c.gates} />
          <SendingLimits config={c} />
          <SchedulerPanel scheduler={sch.data} canRun={can('approver')} />
          <AiPanel config={c} />
          <SuppressionList list={sup.data} />
        </div>
      )}
    </>
  )
}

export default function RulesScreen() {
  return (
    <OutreachShell title='Rules and gates' subtitle='The guard rails the system enforces. They are changed on the Settings tab, not on this page.'>
      <Rules />
    </OutreachShell>
  )
}
