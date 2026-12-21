/**
 * Post-login redirect targets come from the URL (?returnUrl=...), so they are untrusted.
 * Only same-origin, in-app paths are allowed; anything else falls back to `fallback`.
 */
const AUTH_PREFIXES = ['/login', '/forgot-password', '/reset-password', '/register', '/mfa-enroll', '/pages/']

export function safeReturnUrl(value, fallback = '/home') {
  const raw = Array.isArray(value) ? value[0] : value
  if (typeof raw !== 'string') return fallback
  const url = raw.trim()
  if (!url.startsWith('/')) return fallback // absolute URLs, "javascript:", relative paths
  if (url.startsWith('//') || url.startsWith('/\\')) return fallback // protocol-relative
  if (/[\u0000-\u001f\\]/.test(url)) return fallback // control chars / backslash tricks
  if (url === '/') return fallback
  const path = url.split(/[?#]/)[0].replace(/\/+$/, '') || '/'
  if (AUTH_PREFIXES.some(p => path === p.replace(/\/$/, '') || path.startsWith(p.endsWith('/') ? p : `${p}/`))) {
    return fallback
  }
  return url
}
