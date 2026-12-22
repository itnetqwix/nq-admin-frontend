/** Plain-text formatting helpers shared by every outreach module. */
export const words = s => String(s ?? '').replace(/_/g, ' ')
export const fmtDate = d => (d ? new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '')
export const money = n => (n == null || n === '' ? '' : `$${Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 })}`)
