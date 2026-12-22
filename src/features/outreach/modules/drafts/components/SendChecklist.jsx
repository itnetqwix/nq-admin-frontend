import RuleFindings from './RuleFindings'

/** Right-hand column: rule findings, why the last send was refused, and the standing reminder. */
export default function SendChecklist({ findings, blockedReasons = [] }) {
  return (
    <div>
      <h3 className='mb-2 text-sm font-semibold'>Rule check</h3>
      <RuleFindings findings={findings} />
      {blockedReasons.length ? (
        <div className='mt-3 rounded-lg border border-danger-border bg-danger-bg px-3 py-2 text-sm text-danger-fg'>
          <b>Last send was refused:</b>
          {blockedReasons.map(r => (
            <div key={r}>- {r}</div>
          ))}
        </div>
      ) : null}
      <p className='mt-3 text-xs text-muted'>Rules run on every draft, whoever wrote it. A human must approve before anything can send.</p>
    </div>
  )
}
