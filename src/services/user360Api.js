import { adminFetch } from 'src/services/http'

const isApiFailure = (data, response) =>
  !response.ok || String(data?.status ?? '').toLowerCase() === 'fail'

const readError = data => {
  const e = data?.error
  if (typeof e === 'string') return e
  if (e?.message) return String(e.message)
  try {
    if (e != null) return JSON.stringify(e)
  } catch (_) {
    /* ignore */
  }
  return 'Request failed'
}

/** Handles occasional double-wrapped `result.result` payloads. */
const unwrap = data => {
  let r = data?.result
  if (r && typeof r === 'object' && r.result != null && r.user == null && typeof r.result === 'object') {
    return r.result
  }
  return r
}

const toQueryString = query => {
  const params = new URLSearchParams()
  Object.entries(query || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value))
  })
  const str = params.toString()
  return str ? `?${str}` : ''
}

export const getUser360 = async userId => {
  if (!userId || userId === 'undefined') throw new Error('Invalid user id')
  const response = await adminFetch(`/admin/user-360/${userId}`, { method: 'GET' })
  const data = await response.json()
  if (isApiFailure(data, response)) throw new Error(readError(data))
  return unwrap(data)
}

export const getUserLessons = async (userId, query = {}) => {
  if (!userId || userId === 'undefined') throw new Error('Invalid user id')
  const response = await adminFetch(`/admin/user-lessons/${userId}${toQueryString(query)}`, { method: 'GET' })
  const data = await response.json()
  if (isApiFailure(data, response)) throw new Error(readError(data))
  return unwrap(data) || { items: [], pagination: { page: 1, limit: 20, total: 0 } }
}

export const getUserReviews = async (userId, query = {}) => {
  if (!userId || userId === 'undefined') throw new Error('Invalid user id')
  const response = await adminFetch(`/admin/user-reviews/${userId}${toQueryString(query)}`, { method: 'GET' })
  const data = await response.json()
  if (isApiFailure(data, response)) throw new Error(readError(data))
  return unwrap(data) || { items: [], pagination: { page: 1, limit: 20, total: 0 } }
}

export const getUserAssets = async (userId, query = {}) => {
  if (!userId || userId === 'undefined') throw new Error('Invalid user id')
  const response = await adminFetch(`/admin/user-assets/${userId}${toQueryString(query)}`, { method: 'GET' })
  const data = await response.json()
  if (isApiFailure(data, response)) throw new Error(readError(data))
  return (
    unwrap(data) || {
      clips: { items: [], pagination: { page: 1, limit: 20, total: 0 } },
      reports: { items: [], pagination: { page: 1, limit: 20, total: 0 } },
      savedSessions: { items: [], pagination: { page: 1, limit: 20, total: 0 } }
    }
  )
}

export const getUserTimeline = async (userId, query = {}) => {
  if (!userId || userId === 'undefined') throw new Error('Invalid user id')
  const response = await adminFetch(`/admin/user-timeline/${userId}${toQueryString(query)}`, { method: 'GET' })
  const data = await response.json()
  if (isApiFailure(data, response)) throw new Error(readError(data))
  return unwrap(data) || { items: [], pagination: { page: 1, limit: 30, total: 0 } }
}

export const getClipPlayUrl = async clipId => {
  if (!clipId || clipId === 'undefined') throw new Error('Invalid clip id')
  const response = await adminFetch(`/admin/clip-play-url/${clipId}`, { method: 'GET' })
  const data = await response.json()
  if (isApiFailure(data, response)) throw new Error(readError(data))
  return unwrap(data) || {}
}

export const deleteAdminEntity = async ({ entityType, entityId, mode = 'soft', reason = '' }) => {
  const params = new URLSearchParams()
  if (mode) params.set('mode', mode)
  if (reason) params.set('reason', reason)
  const response = await adminFetch(`/admin/entity/${entityType}/${entityId}?${params.toString()}`, {
    method: 'DELETE'
  })
  const data = await response.json()
  if (isApiFailure(data, response)) throw new Error(readError(data))
  return unwrap(data)
}

export const getAuditLogs = async (userId, query = {}) => {
  const q = { ...query }
  if (userId && userId !== 'undefined') q.userId = userId
  const response = await adminFetch(`/admin/audit-logs${toQueryString(q)}`, { method: 'GET' })
  const data = await response.json()
  if (isApiFailure(data, response)) throw new Error(readError(data))
  return unwrap(data) || { items: [], pagination: { page: 1, limit: 20, total: 0 } }
}

export const getCallDiagnostics = async (query = {}) => {
  const response = await adminFetch(`/admin/call-diagnostics${toQueryString(query)}`, { method: 'GET' })
  const data = await response.json()
  if (isApiFailure(data, response)) throw new Error(readError(data))
  return data?.data || { diagnostics: [], total: 0, limit: 25, skip: 0 }
}

/** Live lessons (both joined) — filters: hours|from/to, q, trainer, trainee, live, kind, hasClipIssues, limit, skip. */
export const getLiveLessons = async (query = {}) => {
  const response = await adminFetch(`/admin/live-lessons${toQueryString(query)}`, { method: 'GET' })
  const data = await response.json()
  if (isApiFailure(data, response)) throw new Error(readError(data))
  return (
    data?.data || {
      hours: 360,
      items: [],
      total: 0,
      summary: { returned: 0, live: 0, withClipIssues: 0 }
    }
  )
}

/** One session: both participants, clients, clip play events, timeline. */
export const getLiveLessonDebug = async sessionId => {
  const response = await adminFetch(`/admin/live-lessons/${encodeURIComponent(sessionId)}`, { method: 'GET' })
  const data = await response.json()
  if (isApiFailure(data, response)) throw new Error(readError(data))
  return data?.data || null
}

export const getPlatformActivity = async (query = {}) => {
  const qs = toQueryString(query)
  const paths = [`/admin/logs/activity${qs}`, `/admin/platform-activity${qs}`]
  let lastError = 'Failed to load platform activity'

  for (const path of paths) {
    const response = await adminFetch(path, { method: 'GET' })
    let data = null
    try {
      data = await response.json()
    } catch {
      data = null
    }
    if (response.status === 404) {
      lastError =
        'Platform activity API not found on this server. Redeploy nq-backend (route: GET /admin/platform-activity).'
      continue
    }
    if (isApiFailure(data, response)) {
      throw new Error(readError(data) || lastError)
    }
    return unwrap(data) || { items: [], pagination: { page: 1, limit: 25, total: 0 }, counts: {} }
  }

  throw new Error(lastError)
}

const unwrapData = data => data?.data ?? unwrap(data)

export const getUserSupportTickets = async userId => {
  if (!userId || userId === 'undefined') throw new Error('Invalid user id')
  const response = await adminFetch(`/admin/users/${userId}/support-tickets`, { method: 'GET' })
  const data = await response.json()
  if (isApiFailure(data, response)) throw new Error(readError(data))
  return unwrapData(data) || { feedback: [], concerns: [] }
}

export const getUserReferrals = async userId => {
  if (!userId || userId === 'undefined') throw new Error('Invalid user id')
  const response = await adminFetch(`/admin/users/${userId}/referrals`, { method: 'GET' })
  const data = await response.json()
  if (isApiFailure(data, response)) throw new Error(readError(data))
  return unwrapData(data)
}

export const revokeUserSession = async (userId, sessionId) => {
  if (!userId || !sessionId) throw new Error('userId and sessionId required')
  const response = await adminFetch(`/admin/users/${userId}/sessions/${sessionId}/revoke`, {
    method: 'POST',
    body: JSON.stringify({})
  })
  const data = await response.json()
  if (isApiFailure(data, response)) throw new Error(readError(data))
  return unwrapData(data) || data?.data || { revoked: true }
}

export const revokeAllUserSessions = async userId => {
  if (!userId || userId === 'undefined') throw new Error('Invalid user id')
  const response = await adminFetch(`/admin/users/${userId}/sessions/revoke-all`, {
    method: 'POST',
    body: JSON.stringify({})
  })
  const data = await response.json()
  if (isApiFailure(data, response)) throw new Error(readError(data))
  return unwrapData(data) || data?.data || { revokedCount: 0 }
}

export const setUserStorage = async (userId, body) => {
  if (!userId || userId === 'undefined') throw new Error('Invalid user id')
  const response = await adminFetch(`/admin/users/${userId}/storage`, {
    method: 'POST',
    body: JSON.stringify(body || {})
  })
  const data = await response.json()
  if (isApiFailure(data, response)) {
    const err = new Error(readError(data))
    err.code = data?.code
    throw err
  }
  return unwrapData(data) || data?.data || data
}

const postStorageLifecycle = async (userId, action, reason) => {
  if (!userId || userId === 'undefined') throw new Error('Invalid user id')
  const response = await adminFetch(`/admin/users/${userId}/storage/${action}`, {
    method: 'POST',
    body: JSON.stringify({ reason })
  })
  const data = await response.json()
  if (isApiFailure(data, response)) throw new Error(readError(data))
  return data?.data || data
}

export const cancelUserStoragePlan = (userId, reason) => postStorageLifecycle(userId, 'cancel', reason)
export const resumeUserStoragePlan = (userId, reason) => postStorageLifecycle(userId, 'resume', reason)
export const releaseUserScheduledChange = (userId, reason) =>
  postStorageLifecycle(userId, 'release-schedule', reason)

export const getStorageHealth = async () => {
  const response = await adminFetch('/admin/storage/health')
  const data = await response.json()
  if (isApiFailure(data, response)) throw new Error(readError(data))
  return data?.data || {}
}

export const getStorageSubscribers = async (query = {}) => {
  const params = new URLSearchParams()
  Object.entries(query).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') params.set(k, String(v))
  })
  const response = await adminFetch(`/admin/storage/subscribers?${params.toString()}`)
  const data = await response.json()
  if (isApiFailure(data, response)) throw new Error(readError(data))
  return data?.data || {}
}

export const getUserStorageHistory = async userId => {
  if (!userId || userId === 'undefined') throw new Error('Invalid user id')
  const response = await adminFetch(`/admin/users/${userId}/storage/history`)
  const data = await response.json()
  if (isApiFailure(data, response)) throw new Error(readError(data))
  return data?.data?.history || []
}
