import { adminFetch } from 'src/services/http'

const handleRes = async response => {
  const data = await response.json()
  if (!response.ok || String(data?.status ?? '').toLowerCase() === 'fail') {
    const msg = typeof data?.error === 'string' ? data.error : data?.error?.message || 'Request failed'
    throw new Error(msg)
  }
  return data
}

export const listAccountDeletions = async (query = {}) => {
  const params = new URLSearchParams()
  Object.entries(query).forEach(([k, v]) => {
    if (v != null && v !== '') params.set(k, String(v))
  })
  const qs = params.toString()
  const res = await adminFetch(`/admin/account-deletions${qs ? `?${qs}` : ''}`, { method: 'GET' })
  return handleRes(res)
}

export const restoreAccountDeletion = async (id, note) => {
  const res = await adminFetch(`/admin/account-deletions/${id}/restore`, {
    method: 'POST',
    body: JSON.stringify({ note: note || undefined })
  })
  return handleRes(res)
}

export const addAccountDeletionNote = async (id, note) => {
  const res = await adminFetch(`/admin/account-deletions/${id}/notes`, {
    method: 'POST',
    body: JSON.stringify({ note })
  })
  return handleRes(res)
}
