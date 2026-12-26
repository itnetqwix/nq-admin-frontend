import { Chip, SettingsLink } from 'src/features/outreach/components'
import { GATES } from 'src/features/outreach/lib'
import RulePanel from './RulePanel'

export default function LaunchGates({ gates }) {
  return (
    <RulePanel title='Launch gates'>
      {GATES.map(([k, l]) => (
        <div key={k} className='flex items-center justify-between border-t border-border py-2'>
          <span>{l}</span>
          <Chip tone={gates[k] ? 'success' : 'danger'}>{gates[k] ? 'open' : 'closed'}</Chip>
        </div>
      ))}
      <p className='text-xs text-muted'>Opened on the <SettingsLink /> by an outreach admin, only after Phil approves each item.</p>
    </RulePanel>
  )
}
