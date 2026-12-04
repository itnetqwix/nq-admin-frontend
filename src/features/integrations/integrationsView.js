/** Pure helpers for the External tools page: search, grouping and plain-language labels. */

/** Same order as the backend catalog, so the page reads from money and data down to monitoring. */
const CATEGORY_ORDER = ['payments', 'stores', 'data', 'hosting', 'realtime', 'messaging', 'auth', 'analytics', 'monitoring', 'ai']

const APP_LABEL = { api: 'API', web: 'Website', mobile: 'Mobile app', admin: 'Admin' }

export const appLabel = app => APP_LABEL[app] || app

const STATUS = {
  configured: { tone: 'success', label: 'Set up on server' },
  partial: { tone: 'warning', label: 'Partly set up' },
  not_configured: { tone: 'warning', label: 'Not set up on this server' },
  not_tracked: { tone: 'neutral', label: 'Managed outside the API' }
}

export const statusMeta = status => STATUS[status] || STATUS.not_tracked

const text = i => [i.name, i.purpose, i.categoryLabel, i.note, ...(i.usedBy || []).map(appLabel)].join(' ').toLowerCase()

/** `q` matches name, purpose, category, note and which app uses it. `category` is an id or 'all'. */
export function filterIntegrations(items = [], { q = '', category = 'all' } = {}) {
  const needle = String(q).trim().toLowerCase()
  return items.filter(i => (category === 'all' || i.category === category) && (!needle || text(i).includes(needle)))
}

export function groupByCategory(items = []) {
  const rank = c => {
    const i = CATEGORY_ORDER.indexOf(c)
    return i === -1 ? CATEGORY_ORDER.length : i
  }
  const groups = new Map()
  for (const item of items) {
    if (!groups.has(item.category)) groups.set(item.category, { category: item.category, label: item.categoryLabel, items: [] })
    groups.get(item.category).items.push(item)
  }
  return [...groups.values()].sort((a, b) => rank(a.category) - rank(b.category))
}

/** Filter chips with counts, e.g. "Payments (1)". Always starts with "All". */
export function categoryOptions(items = []) {
  return [{ value: 'all', label: `All (${items.length})` }, ...groupByCategory(items).map(g => ({ value: g.category, label: `${g.label} (${g.items.length})` }))]
}

/** Headline counts. "Needs attention" = a tool the server can check that is not fully set up. */
export function summarize(items = []) {
  const count = s => items.filter(i => i.status === s).length
  return {
    total: items.length,
    configured: count('configured'),
    needsAttention: count('partial') + count('not_configured'),
    notTracked: count('not_tracked')
  }
}

/** Buttons for a card, without repeating the same URL twice. Dashboard first, then login, docs, extras. */
export function cardLinks(item) {
  const seen = new Set()
  const out = []
  const add = (label, url, primary = false) => {
    if (!url || seen.has(url)) return
    seen.add(url)
    out.push({ label, url, primary })
  }
  add('Open dashboard', item.dashboardUrl, true)
  add('Login', item.loginUrl)
  for (const l of item.links || []) add(l.label, l.url)
  add('Docs', item.docsUrl)
  return out
}
