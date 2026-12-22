import { Chip } from 'src/features/outreach/components'
import RulePanel from './RulePanel'

export default function SuppressionList({ list }) {
  return (
    <RulePanel title='Suppression list (never email)'>
      {list?.length ? list.map(s => <div key={s._id || s.email}>{s.email} <Chip tone='neutral'>{s.reason}</Chip></div>) : <span className='text-muted'>Empty.</span>}
    </RulePanel>
  )
}
