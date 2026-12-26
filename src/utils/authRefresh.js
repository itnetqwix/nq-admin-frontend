import authConfig from 'src/configs/auth'
import { persistSession, readStoredRefreshToken, isRememberMeEnabled } from 'src/utils/authStorage'

const apiBase = () => process.env.NEXT_PUBLIC_API_BASE_URL || ''

let refreshInFlight = null
let lastFailureTransient = false

/** Rate limits and server faults say nothing about whether the session is still good. */
export const isTransientStatus = status => status === 429 || status >= 500

/** True when the last refresh failed without the server rejecting the session. */
export const wasRefreshFailureTransient = () => lastFailureTransient

/**
 * Exchange refresh_token for a new access (+ rotated refresh).
 * Returns the new access token or null.
 */
export async function refreshAdminAccessToken() {
  if (refreshInFlight) return refreshInFlight

  refreshInFlight = (async () => {
    lastFailureTransient = false
    const refreshToken = readStoredRefreshToken()
    if (!refreshToken) return null
    try {
      const res = await fetch(`${apiBase()}${authConfig.refreshEndpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken })
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        lastFailureTransient = isTransientStatus(res.status)

        return null
      }
      const data =
        body?.result?.data ||
        body?.data?.data ||
        body?.data ||
        body
      const accessToken = data?.access_token
      const nextRefresh = data?.refresh_token || refreshToken
      if (!accessToken) return null
      persistSession(accessToken, null, {
        rememberMe: isRememberMeEnabled(),
        refreshToken: nextRefresh
      })
      return accessToken
    } catch {
      lastFailureTransient = true

      return null
    } finally {
      refreshInFlight = null
    }
  })()

  return refreshInFlight
}
