import { adminFetch } from 'src/services/http'

export async function patchWriteUsTicket(id, ticket_status, note = '') {
  const res = await adminFetch(`/admin/write-us/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ ticket_status, note })
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || String(data?.status || '').toLowerCase() === 'fail') {
    throw new Error(data?.error || data?.message || 'Update failed')
  }
  return data?.data ?? data
}

export async function patchFeedbackStatus(id, ticket_status) {
  const res = await adminFetch(`/admin/feedback/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ ticket_status })
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || String(data?.status || '').toLowerCase() === 'fail') {
    throw new Error(data?.error || data?.message || 'Update failed')
  }
  return data?.data ?? data
}

export async function patchRaiseConcernTicket(id, ticket_status, note = '') {
  const res = await adminFetch(`/admin/raise-concern/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ ticket_status, note })
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || String(data?.status || '').toLowerCase() === 'fail') {
    throw new Error(data?.error || data?.message || 'Update failed')
  }
  return data?.data ?? data
}
