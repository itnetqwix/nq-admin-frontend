import { adminFetch } from 'src/services/http'

const handleRes = async response => {
  const data = await response.json()
  if (!response.ok || String(data?.status ?? '').toLowerCase() === 'fail') {
    const msg = typeof data?.error === 'string' ? data.error : data?.error?.message || 'Request failed'
    throw new Error(msg)
  }
  return data
}

export const listPromoCodes = async (query = {}) => {
  const params = new URLSearchParams()
  Object.entries(query).forEach(([k, v]) => {
    if (v != null && v !== '') params.set(k, String(v))
  })
  const qs = params.toString()
  const res = await adminFetch(`/admin/promo-codes${qs ? `?${qs}` : ''}`, { method: 'GET' })
  return handleRes(res)
}

export const getPromoCodeById = async id => {
  const res = await adminFetch(`/admin/promo-codes/${id}`, { method: 'GET' })
  return handleRes(res)
}

export const createPromoCode = async body => {
  const res = await adminFetch('/admin/promo-codes', {
    method: 'POST',
    body: JSON.stringify(body)
  })
  return handleRes(res)
}

export const updatePromoCode = async (id, body) => {
  const res = await adminFetch(`/admin/promo-codes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body)
  })
  return handleRes(res)
}

export const deletePromoCode = async id => {
  const res = await adminFetch(`/admin/promo-codes/${id}`, { method: 'DELETE' })
  return handleRes(res)
}

export const togglePromoCode = async id => {
  const res = await adminFetch(`/admin/promo-codes/${id}/toggle`, { method: 'PATCH' })
  return handleRes(res)
}

export const togglePromoVisibility = async id => {
  const res = await adminFetch(`/admin/promo-codes/${id}/visibility`, { method: 'PATCH' })
  return handleRes(res)
}
