import { Chip, RunPassButton, SettingsLink } from 'src/features/outreach/components'
import { describeLastPass } from 'src/features/outreach/lib'
import RulePanel from './RulePanel'

export default function SchedulerPanel({ scheduler: s, canRun }) {
  const last = s?.last
  return (
    <RulePanel title='Scheduler'>
      {s ? (
        <>
          <div className='flex flex-wrap items-center gap-2'>
            Automatic sending: <Chip tone={s.enabled ? 'success' : 'warning'}>{s.enabled ? 'on' : 'off'}</Chip>
            {canRun ? <RunPassButton size='sm' /> : null}
          </div>
          {!s.enabled ? <p className='text-xs text-muted'>Queued emails only go out when someone presses Run a pass now. An outreach admin can turn automatic sending on from the <SettingsLink />.</p> : null}
          {last ? <p className='text-xs text-muted'>{describeLastPass(last)}</p> : null}
        </>
      ) : <span className='text-muted'>Loading…</span>}
    </RulePanel>
  )
}
