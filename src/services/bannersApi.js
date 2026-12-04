import { adminFetch } from 'src/services/http'

const handleRes = async response => {
  const data = await response.json()
  if (!response.ok || String(data?.status ?? '').toLowerCase() === 'fail') {
    const msg = typeof data?.error === 'string' ? data.error : data?.error?.message || 'Request failed'
    throw new Error(msg)
  }
  return data
}

export const listBanners = async (query = {}) => {
  const params = new URLSearchParams()
  Object.entries(query).forEach(([k, v]) => {
    if (v != null && v !== '') params.set(k, String(v))
  })
  const qs = params.toString()
  const res = await adminFetch(`/admin/banners${qs ? `?${qs}` : ''}`, { method: 'GET' })
  return handleRes(res)
}

export const createBanner = async body => {
  const res = await adminFetch('/admin/banners', {
    method: 'POST',
    body: JSON.stringify(body)
  })
  return handleRes(res)
}

export const updateBanner = async (id, body) => {
  const res = await adminFetch(`/admin/banners/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body)
  })
  return handleRes(res)
}

export const toggleBanner = async id => {
  const res = await adminFetch(`/admin/banners/${id}/toggle`, { method: 'PATCH' })
  return handleRes(res)
}

export const deleteBanner = async id => {
  const res = await adminFetch(`/admin/banners/${id}`, { method: 'DELETE' })
  return handleRes(res)
}
