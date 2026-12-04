import { adminFetch } from 'src/services/http'

/** Strip ResponseBuilder wrapper fields from `result` payloads. */
export function unwrapAdminResult(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return payload
  }
  const { message, status, msg, ...rest } = payload
  return rest
}

export async function fetchDashboardMetrics() {
  const res = await adminFetch('/admin/dashboard-metrics')
  const json = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(json?.error || json?.message || 'Failed to load dashboard metrics')
  }
  return unwrapAdminResult(json?.result) || null
}

export async function fetchGlobalCommission() {
  const res = await adminFetch('/admin/get-global-commission')
  const json = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(json?.error || json?.message || 'Failed to load commission')
  }
  const result = json?.result
  if (Array.isArray(result)) {
    return result.filter(item => item && typeof item === 'object' && item._id != null)
  }
  return []
}

export async function fetchOnlineUsers() {
  const res = await adminFetch('/admin/online-users')
  const json = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(json?.error || json?.message || 'Failed to load online users')
  }
  const payload = unwrapAdminResult(json?.result) || json?.result
  return Array.isArray(payload?.users) ? payload.users : []
}
