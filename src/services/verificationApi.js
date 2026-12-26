import { adminFetch } from 'src/services/http'

export async function getTrainerVerifications(query = {}) {
  const params = new URLSearchParams()
  Object.entries(query).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '') return
    params.set(k, String(v))
  })
  const res = await adminFetch(`/admin/trainer-verifications?${params}`)
  const data = await res.json()
  if (!res.ok) throw new Error(data?.error || data?.message || 'Failed to load queue')
  return data?.data ?? data
}

export async function getTrainerVerificationDetail(userId) {
  const res = await adminFetch(`/admin/trainer-verifications/${userId}`)
  const data = await res.json()
  if (!res.ok) throw new Error(data?.error || data?.message || 'Failed to load detail')
  return data?.data ?? data
}

export async function approveTrainerVerification(userId, { force = false } = {}) {
  const res = await adminFetch(`/admin/trainer-verifications/${userId}/approve`, {
    method: 'POST',
    body: JSON.stringify({ force: Boolean(force) })
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data?.error || data?.message || 'Approve failed')
  return data?.data ?? data
}

export async function rejectTrainerVerification(userId, reason) {
  const res = await adminFetch(`/admin/trainer-verifications/${userId}/reject`, {
    method: 'POST',
    body: JSON.stringify({ reason })
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data?.error || data?.message || 'Reject failed')
  return data?.data ?? data
}

export async function requestTrainerChanges(userId, message) {
  const res = await adminFetch(`/admin/trainer-verifications/${userId}/request-changes`, {
    method: 'POST',
    body: JSON.stringify({ message })
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data?.error || data?.message || 'Request changes failed')
  return data?.data ?? data
}

export async function getPendingVerificationCount() {
  const res = await adminFetch('/admin/trainer-verifications/pending-count')
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data?.message || data?.error || 'Failed to load pending verifications')
  }
  return Number(data?.data?.total ?? data?.result?.total ?? 0) || 0
}
