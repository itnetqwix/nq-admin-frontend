import { Chip, SettingsLink } from 'src/features/outreach/components'
import RulePanel from './RulePanel'

export default function AiPanel({ config: c }) {
  return (
    <RulePanel title='AI'>
      <div>Configured: <Chip tone={c.aiConfigured ? 'success' : 'danger'}>{c.aiConfigured ? 'yes' : 'no'}</Chip></div>
      <div>Draft model: {c.models.draft}</div>
      <div>Classify model: {c.models.classify}</div>
      <div>Approved founder quotes: {c.approvedQuotes}</div>
      <p className='text-xs text-muted'>Models are chosen on the <SettingsLink />. The AI key is set on the server.</p>
    </RulePanel>
  )
}
