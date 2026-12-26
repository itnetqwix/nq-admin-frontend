import adminApi from 'src/services/adminApi'
import { sessionIdFromAccessToken } from 'src/utils/currentSession'
import { readStoredToken } from 'src/utils/authStorage'

/** Without this header the API cannot tell which session is ours, and "sign out others" signs out all. */
const sessionHeaders = () => {
  const sid = sessionIdFromAccessToken(readStoredToken())

  return sid ? { 'X-NQ-Session-Id': sid } : {}
}

/** GET /user/2fa/status -> { enabled, method, lastVerifiedAt, trustedDeviceCount } */
export const getTwoFactorStatus = () => adminApi.get('/user/2fa/status')

/** POST /user/2fa/disable */
export const disableTwoFactor = (body = {}) => adminApi.post('/user/2fa/disable', body)

/** GET /user/2fa/trusted-devices -> [{ id, label, lastSeenAt, location, current }] */
export const listTrustedDevices = async () => {
  const data = await adminApi.get('/user/2fa/trusted-devices')
  return Array.isArray(data) ? data : []
}

/** DELETE /user/2fa/trusted-devices/:id */
export const revokeTrustedDevice = id =>
  adminApi.delete(`/user/2fa/trusted-devices/${encodeURIComponent(id)}`)

/** GET /auth/sessions -> session[] */
export const listActiveSessions = async () => {
  const data = await adminApi.get('/auth/sessions', { headers: sessionHeaders() })
  if (Array.isArray(data)) return data
  return Array.isArray(data?.sessions) ? data.sessions : []
}

/** POST /auth/sessions/revoke */
export const revokeActiveSession = sessionId =>
  adminApi.post('/auth/sessions/revoke', { sessionId }, { headers: sessionHeaders() })

/** POST /auth/sessions/revoke-others */
export const revokeOtherActiveSessions = async () => {
  const headers = sessionHeaders()
  if (!headers['X-NQ-Session-Id']) {
    throw new Error('This session could not be identified. Sign out and sign in again, then retry.')
  }

  return adminApi.post('/auth/sessions/revoke-others', {}, { headers })
}
