import adminApi from 'src/services/adminApi'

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
  const data = await adminApi.get('/auth/sessions')
  if (Array.isArray(data)) return data
  return Array.isArray(data?.sessions) ? data.sessions : []
}

/** POST /auth/sessions/revoke */
export const revokeActiveSession = sessionId =>
  adminApi.post('/auth/sessions/revoke', { sessionId })

/** POST /auth/sessions/revoke-others */
export const revokeOtherActiveSessions = () => adminApi.post('/auth/sessions/revoke-others', {})
