import { formatInt } from 'src/utils/format'

const FUNNEL_LABEL = {
  trainer_profile_viewed: 'Viewed a coach profile',
  slot_selected: 'Picked a time slot',
  checkout_started: 'Started checkout',
  booking_created: 'Booked a lesson',
  lesson_completed: 'Completed a lesson'
}

const SOURCE_LABEL = { $direct: 'Direct visit' }
const cap = s => String(s || '').replace(/^./, c => c.toUpperCase())

/** `$pageview` -> "Page views"; `slot_selected` -> "Slot selected". */
export function eventLabel(event) {
  if (event === '$pageview') return 'Page views'
  return cap(String(event || '').replace(/_/g, ' '))
}

export function sourceLabel(source) {
  return SOURCE_LABEL[source] || cap(String(source || '').replace(/^www\./, ''))
}

/** `TrainerProfile` -> "Trainer Profile" (app screen names are React Navigation route names). */
export function screenLabel(name) {
  return String(name || 'Unknown').replace(/([a-z0-9])([A-Z])/g, '$1 $2')
}

export function posthogTiles(data) {
  if (!data?.configured) return []
  const t = data.totals || {}
  const app = data.app || {}
  return [
    { key: 'users', label: 'People', value: formatInt(t.users), hint: `Last ${data.days} days` },
    { key: 'sessions', label: 'Sessions', value: formatInt(t.sessions) },
    { key: 'pageviews', label: 'Page views', value: formatInt(t.pageviews), hint: 'Website only' },
    { key: 'events', label: 'Events', value: formatInt(t.events), hint: 'All tracked actions' },
    { key: 'opens', label: 'App opens', value: formatInt(app.opens), hint: `${formatInt(app.openers)} people` },
    { key: 'installs', label: 'App installs', value: formatInt(app.installs), hint: `${formatInt(app.updates)} updates` }
  ]
}

export function dailyTrend(daily = []) {
  return {
    categories: daily.map(d => d.day),
    series: [
      { name: 'People', data: daily.map(d => d.users) },
      { name: 'Page views', data: daily.map(d => d.pageviews) }
    ]
  }
}

/** Funnel steps with the share of the first step and of the previous one (null when there is nothing to divide by). */
export function funnelRows(funnel = []) {
  const first = funnel[0]?.users || 0
  return funnel.map((step, i) => {
    const prev = i ? funnel[i - 1].users : 0
    return {
      key: step.event,
      label: FUNNEL_LABEL[step.event] || eventLabel(step.event),
      users: step.users,
      ofFirst: first ? step.users / first : null,
      ofPrevious: i && prev ? step.users / prev : null
    }
  })
}

/** True when PostHog is connected but has not received anything in the period. */
export function isEmptyPosthog(data) {
  return Boolean(data?.configured) && !data.totals?.events
}

export function formatUsd(usd) {
  if (usd === null || usd === undefined || usd === '' || !Number.isFinite(Number(usd))) return '—'
  const n = Number(usd)
  if (n === 0) return '$0.00'
  return Math.abs(n) < 0.01 ? `$${n.toFixed(4)}` : `$${n.toFixed(2)}`
}

export function formatMs(ms) {
  if (ms === null || ms === undefined || ms === '' || !Number.isFinite(Number(ms))) return '—'
  const n = Number(ms)
  return Math.abs(n) >= 1000 ? `${(n / 1000).toFixed(2)} s` : `${Math.round(n)} ms`
}

function vitalStatus(value, goodMax, needsWorkMax) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return { status: 'empty', statusLabel: 'No data' }
  }
  const n = Number(value)
  if (n <= goodMax) return { status: 'good', statusLabel: 'Good' }
  if (n <= needsWorkMax) return { status: 'needs-improvement', statusLabel: 'Needs work' }
  return { status: 'poor', statusLabel: 'Poor' }
}

/** Core Web Vitals p75 cards with Google/PostHog good / needs-work / poor thresholds. */
export function webVitalRows(webVitals = {}) {
  const clsVal =
    webVitals.cls === null || webVitals.cls === undefined || !Number.isFinite(Number(webVitals.cls))
      ? '—'
      : Number(webVitals.cls).toFixed(3)
  return [
    {
      key: 'lcp',
      label: 'LCP (load)',
      hint: 'Good <= 2.50 s',
      value: formatMs(webVitals.lcpMs),
      ...vitalStatus(webVitals.lcpMs, 2500, 4000)
    },
    {
      key: 'inp',
      label: 'INP (responsiveness)',
      hint: 'Good <= 200 ms',
      value: formatMs(webVitals.inpMs),
      ...vitalStatus(webVitals.inpMs, 200, 500)
    },
    {
      key: 'cls',
      label: 'CLS (visual stability)',
      hint: 'Good <= 0.100',
      value: clsVal,
      ...vitalStatus(webVitals.cls, 0.1, 0.25)
    },
    {
      key: 'fcp',
      label: 'FCP (first paint)',
      hint: 'Good <= 1.80 s',
      value: formatMs(webVitals.fcpMs),
      ...vitalStatus(webVitals.fcpMs, 1800, 3000)
    }
  ]
}

export function errorSummary(errors = {}) {
  return {
    total: Number(errors.total || 0),
    users: Number(errors.users || 0),
    issues: Number(errors.issues || 0),
    top: (errors.top || []).map((row, idx) => ({
      key: `${row.issueId || row.type}-${idx}`,
      label: row.type ? `${row.type}: ${row.message || 'Unknown error'}` : row.message || 'Unknown error',
      totalLabel: formatInt(row.total),
      usersLabel: formatInt(row.users),
      lastSeen: row.lastSeen || ''
    }))
  }
}

export function aiSummary(ai = {}) {
  const input = Number(ai.inputTokens || 0)
  const output = Number(ai.outputTokens || 0)
  const calls = Number(ai.calls || 0)
  return {
    calls,
    callsLabel: formatInt(calls),
    tokensLabel: formatInt(input + output),
    costLabel: formatUsd(ai.costUsd ?? 0),
    latencyLabel: calls > 0 ? formatMs(ai.avgLatencyMs) : '—',
    errorsLabel: formatInt(ai.errors ?? 0),
    byFeature: (ai.byFeature || []).map((row, idx) => ({
      key: `${row.feature}-${row.model}-${idx}`,
      feature: eventLabel(row.feature),
      model: row.model || 'unknown',
      callsLabel: formatInt(row.calls),
      costLabel: formatUsd(row.costUsd),
      errorsLabel: formatInt(row.errors ?? 0)
    }))
  }
}
