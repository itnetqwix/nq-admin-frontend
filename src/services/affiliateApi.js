import { adminApi, buildQuery } from 'src/services/adminApi'
import { adminFetch } from 'src/services/http'

/** Admin affiliate API. Contract: nq-backend-main/docs/affiliate/API_CONTRACT.md */
const BASE = '/admin/affiliates'
const enc = encodeURIComponent

export const getAffiliateSummary = (days = 30) => adminApi.get(`${BASE}/summary`, { query: { days } })

export const listPartners = query => adminApi.list(`${BASE}/partners`, { query })
export const getPartner = id => adminApi.get(`${BASE}/partners/${enc(id)}`)
/** Everyone this partner brought in, newest first (`status`, `q`, `page`, `pageSize`). */
export const listPartnerReferrals = (id, query) => adminApi.list(`${BASE}/partners/${enc(id)}/referrals`, { query })
export const createPartner = body => adminApi.post(`${BASE}/partners`, body)
/** `body.version` is required (optimistic concurrency). */
export const updatePartner = (id, body) => adminApi.put(`${BASE}/partners/${enc(id)}`, body)
export const setPartnerStatus = (id, status, reason) =>
  adminApi.patch(`${BASE}/partners/${enc(id)}/status`, { status, ...(reason ? { reason } : {}) })

export const approveApplication = id => adminApi.post(`${BASE}/partners/${enc(id)}/approve-application`, {})
export const rejectApplication = (id, reason) => adminApi.post(`${BASE}/partners/${enc(id)}/reject-application`, { reason })

export const listLinks = query => adminApi.list(`${BASE}/links`, { query })
export const createLink = body => adminApi.post(`${BASE}/links`, body)
export const updateLink = (id, body) => adminApi.put(`${BASE}/links/${enc(id)}`, body)
export const setLinkStatus = (id, status) => adminApi.patch(`${BASE}/links/${enc(id)}/status`, { status })

export const listRules = partnerId => adminApi.get(`${BASE}/rules`, { query: { partner_id: partnerId } })
export const createRuleVersion = body => adminApi.post(`${BASE}/rules`, body)

export const listConversions = query => adminApi.list(`${BASE}/conversions`, { query })
export const approveConversion = (id, reason) =>
  adminApi.post(`${BASE}/conversions/${enc(id)}/approve`, reason ? { reason } : {})
export const voidConversion = (id, reason) => adminApi.post(`${BASE}/conversions/${enc(id)}/void`, { reason })
export const markConversionPaid = (id, reference, note) =>
  adminApi.post(`${BASE}/conversions/${enc(id)}/mark-paid`, { reference, ...(note ? { note } : {}) })

export const listEarnings = query => adminApi.list(`${BASE}/earnings`, { query })
export const approveEarning = id => adminApi.post(`${BASE}/earnings/${enc(id)}/approve`, {})
export const voidEarning = (id, reason) => adminApi.post(`${BASE}/earnings/${enc(id)}/void`, { reason })

/** Download the filtered conversions CSV (server enforces affiliate_export and the 5000-row cap). */
export async function downloadConversionsCsv(query = {}) {
  const res = await adminFetch(`${BASE}/export/conversions.csv${buildQuery(query)}`, { method: 'GET' })
  if (!res.ok) throw new Error(`Export failed (${res.status})`)
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `affiliate-conversions-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const getApplicationForm = () => adminApi.get(`${BASE}/application-form`)
export const saveApplicationForm = (questions, version) => adminApi.put(`${BASE}/application-form`, { questions, version })
