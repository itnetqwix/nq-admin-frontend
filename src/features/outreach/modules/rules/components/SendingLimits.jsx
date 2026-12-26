import { Chip, SettingsLink } from 'src/features/outreach/components'
import RulePanel from './RulePanel'

export default function SendingLimits({ config: c }) {
  return (
    <RulePanel title='Sending limits'>
      <div>Email: <Chip tone='neutral'>{c.emailDriver === 'gmail' ? 'Real email' : 'Practice (nothing is sent)'}</Chip></div>
      <div>New pitches per day: {c.limits.maxNewPitchesPerDay}</div>
      <div>Cooldown per outlet: {c.limits.cooldownDays} days</div>
      <div>Maximum touches per outlet: {c.limits.maxTouches}</div>
      <div>Send window (recipient local time): {c.limits.window[0]}:00 to {c.limits.window[1]}:00, weekdays {c.limits.sendWeekdays} (0 = Sunday)</div>
      <p className='text-xs text-muted'>Change these on the <SettingsLink />.</p>
    </RulePanel>
  )
}
