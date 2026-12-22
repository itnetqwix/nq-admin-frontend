import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { OUTREACH_APP_URL } from 'src/configs/adminEnv'
import { readStoredToken } from 'src/utils/authStorage'

/**
 * Client for the separate nq-outreach server. Its own session token lives in sessionStorage (cleared when the tab closes).
 * Admins sign in with their admin session (see OutreachGate); the server decides what each person may do.
 */
const TOKEN_KEY = 'nq_outreach_token'
const USER_KEY = 'nq_outreach_user'

export class OutreachError extends Error {
  constructor(message, status, data) {
    super(message)
    this.status = status
    this.data = data
  }
}

export const outreachConfigured = () => Boolean(OUTREACH_APP_URL)
export const getOutreachToken = () => (typeof window === 'undefined' ? '' : window.sessionStorage.getItem(TOKEN_KEY) || '')
export const getOutreachUser = () => {
  try {
    return JSON.parse(window.sessionStorage.getItem(USER_KEY) || 'null')
  } catch {
    return null
  }
}
export const setOutreachSession = (token, user) => {
  window.sessionStorage.setItem(TOKEN_KEY, token)
  window.sessionStorage.setItem(USER_KEY, JSON.stringify(user))
}
export const clearOutreachSession = () => {
  window.sessionStorage.removeItem(TOKEN_KEY)
  window.sessionStorage.removeItem(USER_KEY)
  window.dispatchEvent(new Event('outreach-auth-lost'))
}

async function send(method, path, body, { auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (auth && getOutreachToken()) headers.Authorization = `Bearer ${getOutreachToken()}`
  const res = await fetch(`${OUTREACH_APP_URL}/api${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  if (res.status === 401 && auth && !path.startsWith('/auth/')) clearOutreachSession()
  return res
}

/** JSON request. Throws OutreachError with the server's plain-language message (and `data.reasons` when a send is refused). */
export async function outreachFetch(method, path, body) {
  const res = await send(method, path, body)
  let data = {}
  try {
    data = await res.json()
  } catch {}
  if (!res.ok) throw new OutreachError(data.error || `Error ${res.status}`, res.status, data)
  return data
}

/** Download a file (PDF, CSV) and open or save it. */
export async function outreachDownload(path, filename, { open = false } = {}) {
  const res = await send('GET', path)
  if (!res.ok) throw new OutreachError('Could not open the file.', res.status, {})
  const url = URL.createObjectURL(await res.blob())
  if (open) window.open(url, '_blank', 'noopener')
  else {
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
  }
}

/** Sign in using the admin session. Returns { token, user } or throws OutreachError. */
export async function ssoWithAdminSession() {
  const token = readStoredToken()
  if (!token) throw new OutreachError('No admin session.', 401, {})
  const res = await send('POST', '/auth/admin-sso', { token }, { auth: false })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new OutreachError(data.error || `Error ${res.status}`, res.status, data)
  return data
}
export async function loginWithPassword(email, password) {
  const res = await send('POST', '/auth/login', { email, password }, { auth: false })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new OutreachError(data.error || `Error ${res.status}`, res.status, data)
  return data
}

const KEY = 'outreach'
/** GET with caching. `path` like '/outlets?channel=magazine'. */
export const useOutreachQuery = (path, options = {}) =>
  useQuery({ queryKey: [KEY, path], queryFn: () => outreachFetch('GET', path), staleTime: 15_000, ...options })

/** Write call. `mutate({ method, path, body })`; refreshes every outreach query when done. */
export function useOutreachMutation(options = {}) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ method = 'POST', path, body }) => outreachFetch(method, path, body),
    ...options,
    onSuccess: (...a) => {
      qc.invalidateQueries({ queryKey: [KEY] })
      options.onSuccess?.(...a)
    }
  })
}
export const useRefreshOutreach = () => {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: [KEY] })
}

/** Message to show a person, including the exact reasons when a send or booking is refused. */
export const errorText = e => (e?.data?.reasons?.length ? `${e.message}\n- ${e.data.reasons.join('\n- ')}` : e?.message || 'Something went wrong')
