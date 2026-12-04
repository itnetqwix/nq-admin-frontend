import { adminFetch } from 'src/services/http'

const handleRes = async response => {
  const data = await response.json().catch(() => ({}))
  if (!response.ok || String(data?.status ?? '').toLowerCase() === 'fail') {
    const msg = typeof data?.error === 'string' ? data.error : data?.error?.message || 'Request failed'
    const err = new Error(msg)
    err.status = response.status
    err.retryAfter = response.headers.get('Retry-After') || data?.retry_after
    throw err
  }
  return data
}

export const listBroadcasts = async (query = {}) => {
  const params = new URLSearchParams()
  Object.entries(query).forEach(([k, v]) => {
    if (v != null && v !== '') params.set(k, String(v))
  })
  const qs = params.toString()
  const res = await adminFetch(`/admin/broadcasts${qs ? `?${qs}` : ''}`, { method: 'GET' })
  return handleRes(res)
}

export const getBroadcastById = async id => {
  const res = await adminFetch(`/admin/broadcasts/${id}`, { method: 'GET' })
  return handleRes(res)
}

export const createBroadcast = async body => {
  const res = await adminFetch('/admin/broadcasts', {
    method: 'POST',
    body: JSON.stringify(body)
  })
  return handleRes(res)
}

export const resendBroadcast = async id => {
  const res = await adminFetch(`/admin/broadcasts/${id}/resend`, { method: 'POST' })
  return handleRes(res)
}

export const deleteBroadcast = async id => {
  const res = await adminFetch(`/admin/broadcasts/${id}`, { method: 'DELETE' })
  return handleRes(res)
}

export const getRecipientPreviewCount = async (query = {}) => {
  const params = new URLSearchParams()
  Object.entries(query).forEach(([k, v]) => {
    if (v != null && v !== '') params.set(k, String(v))
  })
  const qs = params.toString()
  const res = await adminFetch(`/admin/broadcasts/preview-count${qs ? `?${qs}` : ''}`, { method: 'GET' })
  return handleRes(res)
}
