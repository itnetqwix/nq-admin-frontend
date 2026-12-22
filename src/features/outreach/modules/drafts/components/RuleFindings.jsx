/** The live rule-check list. Block findings must be fixed; others are for a person to check. */
export default function RuleFindings({ findings }) {
  if (!findings.length) return <div className='rounded-lg border border-success-border bg-success-bg px-3 py-2 text-sm text-success-fg'>No rule findings.</div>
  return (
    <div className='grid gap-2'>
      {findings.map((f, i) => (
        <div
          key={i}
          className={`rounded-lg border px-3 py-2 text-sm ${
            f.severity === 'block' ? 'border-danger-border bg-danger-bg text-danger-fg' : 'border-warning-border bg-warning-bg text-warning-fg'
          }`}
        >
          <b>{f.severity === 'block' ? 'Must fix: ' : 'Check: '}</b>
          {f.detail}
        </div>
      ))}
    </div>
  )
}
