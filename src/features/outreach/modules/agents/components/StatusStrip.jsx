import { Chip } from 'src/features/outreach/components'

const onOff = (on, label) => <Chip tone={on ? 'success' : 'neutral'}>{`${label} ${on ? 'on' : 'off'}`}</Chip>

/** One-line state of the agent system: switches, MCP connections and any problems the server reports. */
export default function StatusStrip({ info }) {
  const mcp = info.mcp || {}
  const outbound = Array.isArray(mcp.outbound) ? mcp.outbound : []
  const problems = Array.isArray(mcp.problems) ? mcp.problems : []
  return (
    <div className='mb-4 space-y-2 rounded-xl border border-border bg-card p-3'>
      <div className='flex flex-wrap items-center gap-1.5'>
        {onOff(info.enabled, 'Agents')}
        {onOff(info.webResearch, 'Web research')}
        {onOff(info.briefDaily, 'Daily brief')}
        {onOff(mcp.inbound, 'MCP inbound')}
        <Chip tone={outbound.length ? 'info' : 'neutral'}>{outbound.length ? `MCP outbound: ${outbound.join(', ')}` : 'MCP outbound: none'}</Chip>
        {info.model ? <span className='text-xs text-muted'>Model {String(info.model)}</span> : null}
      </div>
      {info.limits ? (
        <p className='text-xs text-muted'>
          Limits per run: {info.limits.maxSteps} steps, {info.limits.maxRunTokens} tokens. {info.limits.maxRunsPerDay} runs a day.
        </p>
      ) : null}
      {problems.length ? (
        <ul className='rounded-lg border border-warning-border bg-warning-bg px-3 py-2 text-sm text-warning-fg'>
          {problems.map((p, i) => <li key={i}>{String(p)}</li>)}
        </ul>
      ) : null}
    </div>
  )
}
