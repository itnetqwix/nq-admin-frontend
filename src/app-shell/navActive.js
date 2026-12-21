/**
 * Which sidebar entry owns the current route.
 * Deep routes count: /apps/users/[id] belongs to the Users entry, /apps/finance/x to Finance.
 * The longest matching path wins so /apps/finance/connect beats /apps/finance.
 */
export const cleanPath = pathname => (pathname && pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname || '')

const owns = (base, pathname) => pathname === base || pathname.startsWith(`${base}/`)

function matchLength(item, pathname) {
  const candidates = [item.path, ...(Array.isArray(item.matchPaths) ? item.matchPaths : [])]
  let best = -1
  for (const p of candidates) {
    if (p && owns(p, pathname) && p.length > best) best = p.length
  }
  return best
}

/** The single { group, item } entry that is active for `pathname`, or null. */
export function findActiveEntry(groups, pathname) {
  const path = cleanPath(pathname)
  let best = null
  let bestLen = -1
  for (const group of groups) {
    for (const item of group.children || []) {
      const len = matchLength(item, path)
      if (len > bestLen) {
        best = { group, item }
        bestLen = len
      }
    }
  }
  return best
}

export const isItemActive = (groups, item, pathname) => findActiveEntry(groups, pathname)?.item === item
