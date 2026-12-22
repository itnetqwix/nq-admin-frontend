/** Server links look like '#/outlet/ID'; turn them into admin routes. */
export const toAdminHref = href => {
  const h = String(href || '')
  if (h.startsWith('#/outlet/')) return `/apps/outreach/prospects/${encodeURIComponent(h.slice(9))}`
  if (h.startsWith('#/draft/')) return `/apps/outreach/review/${encodeURIComponent(h.slice(8))}`
  if (h.startsWith('#/inbox')) return '/apps/outreach/inbox'
  if (h.startsWith('#/')) return `/apps/outreach/${h.slice(2).split('/')[0]}`
  return null
}
