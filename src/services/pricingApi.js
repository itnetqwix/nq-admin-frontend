import { adminFetch } from 'src/services/http'

export async function fetchPricingConfig() {
  const res = await adminFetch('/admin/pricing-config')
  const json = await res.json()
  if (!res.ok) throw new Error(json?.msg || json?.error || 'Failed to load pricing config')
  return json?.data
}

export async function updatePricingConfig(payload) {
  const res = await adminFetch('/admin/pricing-config', {
    method: 'PUT',
    body: JSON.stringify(payload)
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json?.msg || json?.error || 'Save failed')
  return json?.data
}

export async function fetchPricingDefaults() {
  const res = await adminFetch('/admin/pricing-config/defaults')
  const json = await res.json()
  if (!res.ok) throw new Error(json?.msg || json?.error || 'Failed to load defaults')
  return json?.data
}

export async function previewPricingQuote(payload) {
  const res = await adminFetch('/admin/pricing-config/preview-quote', {
    method: 'POST',
    body: JSON.stringify(payload)
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json?.msg || json?.error || 'Preview failed')
  return json?.data
}

export async function fetchUnitEconomics(payload) {
  const res = await adminFetch('/admin/pricing-config/unit-economics', {
    method: 'POST',
    body: JSON.stringify(payload)
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json?.msg || json?.error || 'Unit economics failed')
  return json?.data
}

export async function fetchUnitEconomicsConfig() {
  const res = await adminFetch('/admin/pricing-config/unit-economics-config')
  const json = await res.json()
  if (!res.ok) throw new Error(json?.msg || json?.error || 'Failed to load infra config')
  return json?.data
}

export async function saveUnitEconomicsConfig(payload) {
  const res = await adminFetch('/admin/pricing-config/unit-economics-config', {
    method: 'PUT',
    body: JSON.stringify(payload)
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json?.msg || json?.error || 'Failed to save infra config')
  return json?.data
}

export async function fetchUnitEconomicsDefaults() {
  const res = await adminFetch('/admin/pricing-config/unit-economics-defaults')
  const json = await res.json()
  if (!res.ok) throw new Error(json?.msg || json?.error || 'Failed to load defaults')
  return json?.data
}

export async function fetchPricingHistory(limit = 10) {
  const res = await adminFetch(`/admin/pricing-config/history?limit=${encodeURIComponent(limit)}`)
  const json = await res.json()
  if (!res.ok) throw new Error(json?.msg || json?.error || 'Failed to load history')
  return json?.data
}

export async function fetchSessionTips({ page = 1, limit = 25, status } = {}) {
  const qs = new URLSearchParams({ page: String(page), limit: String(limit) })
  if (status) qs.set('status', status)
  const res = await adminFetch(`/admin/session-tips?${qs}`)
  const json = await res.json()
  if (!res.ok) throw new Error(json?.msg || json?.error || 'Failed to load tips')
  return json?.data
}

export async function refundSessionTip(id, reason) {
  const res = await adminFetch(`/admin/session-tips/${encodeURIComponent(id)}/refund`, {
    method: 'POST',
    body: JSON.stringify({ reason })
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json?.msg || json?.error || 'Refund failed')
  return json?.data
}
