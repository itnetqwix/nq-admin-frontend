import { adminFetch } from 'src/services/http'

function unwrap(res) {
  const data = res?.data ?? res?.result?.data ?? res?.result ?? res
  return data?.data ?? data
}

export async function getReferralDashboard() {
  const res = await adminFetch('/admin/referrals/dashboard')
  const json = await res.json()
  if (!res.ok) throw new Error(json?.error || 'Failed to load referral dashboard')
  return unwrap(json)
}

export async function getReferralRewards(query = {}) {
  const params = new URLSearchParams(query).toString()
  const res = await adminFetch(`/admin/referrals/rewards?${params}`)
  const json = await res.json()
  if (!res.ok) throw new Error(json?.error || 'Failed to load rewards')
  return unwrap(json)
}

async function pointsRequest(path, options = {}) {
  const res = await adminFetch(`/admin/points${path}`, options)
  const json = await res.json()
  if (!res.ok) throw new Error(json?.error || 'Points request failed')
  return unwrap(json)
}

export const getPointsConfig = () => pointsRequest('/config')

export const updatePointsConfig = body =>
  pointsRequest('/config', { method: 'PUT', body: JSON.stringify(body) })

export const adjustUserPoints = body =>
  pointsRequest('/adjust', { method: 'POST', body: JSON.stringify(body) })

export const getPointsLedger = (query = {}) =>
  pointsRequest(`/ledger?${new URLSearchParams(query).toString()}`)

export const getPointsReconcile = () => pointsRequest('/reconcile')

export const getPointsOverview = () => pointsRequest('/overview')

export const getPointsBudget = () => pointsRequest('/budget')

export const getPointsApprovals = (status = 'pending') => pointsRequest(`/approvals?status=${encodeURIComponent(status)}`)

export const decidePointsApproval = (id, decision, note = '') =>
  pointsRequest(`/approvals/${id}/decide`, { method: 'POST', body: JSON.stringify({ decision, note }) })

export const getHeldReferrals = (status = 'held') => pointsRequest(`/referrals/held?status=${encodeURIComponent(status)}`)

export const decideHeldReferral = (id, decision, note = '') =>
  pointsRequest(`/referrals/held/${id}/decide`, { method: 'POST', body: JSON.stringify({ decision, note }) })

export const getPointsCampaigns = () => pointsRequest('/campaigns')

export const createPointsCampaign = body => pointsRequest('/campaigns', { method: 'POST', body: JSON.stringify(body) })

export const setPointsCampaignStatus = (id, status, reason = '') =>
  pointsRequest(`/campaigns/${id}/status`, { method: 'PUT', body: JSON.stringify({ status, reason }) })

export const setPointsBlock = body => pointsRequest('/block', { method: 'POST', body: JSON.stringify(body) })

export const getUserPointsSummary = userId => pointsRequest(`/users/${userId}`)

export const getPointsHistory = () => pointsRequest('/config/history')

export const revertPointsConfig = (id, reason) =>
  pointsRequest(`/config/revert/${id}`, { method: 'POST', body: JSON.stringify({ reason }) })

export const getPointsPreview = (query = {}) =>
  pointsRequest(`/preview?${new URLSearchParams(query).toString()}`)
