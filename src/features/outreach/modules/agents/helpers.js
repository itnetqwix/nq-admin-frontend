import { CHANNELS, safeUrl } from 'src/features/outreach/lib'

/** Pure helpers for the agents module. Everything here treats agent and web text as untrusted: it is only ever rendered as text. */
export const SCOUT_CHANNELS = CHANNELS
export const PREP_TEMPLATES = [['A', 'A Main pitch'], ['B', 'B Expert spotlight'], ['F', 'F Ad enquiry'], ['G', 'G Newsletter rate card'], ['J', 'J Instagram DM text']]

const RUN_TONE = { running: 'info', done: 'success', failed: 'danger', stopped: 'warning' }
export const runTone = status => RUN_TONE[status] || 'neutral'
export const isRunning = status => status === 'running'

const AGENT_TITLE = { brief: 'Daily brief', scout: 'Scout', prep: 'Draft prep' }
export const agentTitle = name => AGENT_TITLE[name] || String(name || 'Agent')

/** "850 ms", "2.4 s", "1 m 5 s". Empty for a missing value. */
export function formatMs(ms) {
  if (ms == null || Number.isNaN(Number(ms))) return ''
  const n = Number(ms)
  if (n < 1000) return `${Math.round(n)} ms`
  if (n < 60_000) return `${(n / 1000).toFixed(1)} s`
  const s = Math.round(n / 1000)
  return `${Math.floor(s / 60)} m ${s % 60} s`
}

export const totalTokens = usage => (Number(usage?.input) || 0) + (Number(usage?.output) || 0)

export const toolTone = risk => (risk === 'propose' ? 'warning' : 'neutral')

/** Build the POST body for a run from the plain form values. Returns { input } or { error }. */
export function buildRunInput(agent, form = {}) {
  if (agent === 'brief') {
    const focus = String(form.focus || '').trim()
    return { input: focus ? { focus } : {} }
  }
  if (agent === 'scout') {
    const brief = String(form.brief || '').trim()
    if (brief.length < 10 || brief.length > 400) return { error: 'Describe what to look for in 10 to 400 characters.' }
    const count = Number(form.count)
    if (!Number.isInteger(count) || count < 1 || count > 8) return { error: 'Ask for between 1 and 8 results.' }
    const input = { brief, count }
    if (form.channel) {
      if (!SCOUT_CHANNELS.includes(form.channel)) return { error: 'Pick a channel from the list.' }
      input.channel = form.channel
    }
    const region = String(form.region || '').trim()
    if (region) input.region = region
    return { input }
  }
  if (agent === 'prep') {
    if (!form.outletId) return { error: 'Open a prospect first.' }
    if (!PREP_TEMPLATES.some(([v]) => v === form.template)) return { error: 'Pick a template.' }
    return { input: { outletId: String(form.outletId), template: form.template } }
  }
  return { error: 'Unknown agent.' }
}

/** One readable line per input value, for the run page. Values are coerced to text. */
export const inputLines = input =>
  Object.entries(input && typeof input === 'object' ? input : {})
    .filter(([, v]) => v !== '' && v != null)
    .map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])

/** Which output list items to show; tolerates a missing or malformed output. */
export const asList = v => (Array.isArray(v) ? v : [])
export const flagsOf = output => asList(output?.flags).map(f => (typeof f === 'string' ? f : JSON.stringify(f)))

/** Links for a proposal: the evidence URLs (that pass safeUrl) and, for contacts, the source page. */
export function proposalLinks(p) {
  const urls = [...asList(p?.evidenceUrls), p?.payload?.sourceUrl].filter(Boolean)
  return [...new Set(urls)].map(u => ({ url: u, href: safeUrl(u) }))
}

export const isContact = p => p?.kind === 'contact'
/** Whether Accept may be pressed. Contact proposals need the person to have verified the source. */
export const canAccept = (p, verified) => !isContact(p) || (Boolean(verified) && Boolean(safeUrl(p?.payload?.sourceUrl)))

export const acceptBody = (p, verified) => (isContact(p) ? { verified: Boolean(verified) } : {})
export const rejectBody = note => {
  const n = String(note || '').trim()
  return n ? { note: n } : {}
}

export const PROPOSAL_TABS = [['pending', 'Pending'], ['accepted', 'Accepted'], ['rejected', 'Rejected']]
export const proposalsPath = status => `/proposals?status=${PROPOSAL_TABS.some(([v]) => v === status) ? status : 'pending'}`
