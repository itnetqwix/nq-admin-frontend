import { adminFetch } from 'src/services/http'

/** Server-paginated unified user directory (trainers + trainees). */
export async function listUsers({
  page = 1,
  limit = 25,
  search = '',
  account_type = '',
  status = '',
  category = '',
  login_type = '',
  time_zone = '',
  country = '',
  from = '',
  to = '',
  min_sessions = '',
  max_sessions = '',
  kyc = ''
} = {}) {
  const params = new URLSearchParams()
  params.set('page', String(page))
  params.set('limit', String(limit))
  if (search?.trim()) params.set('search', search.trim())
  if (account_type) params.set('account_type', account_type)
  if (status) params.set('status', status)
  if (category?.trim()) params.set('category', category.trim())
  if (login_type) params.set('login_type', login_type)
  if (time_zone?.trim()) params.set('time_zone', time_zone.trim())
  if (country?.trim()) params.set('country', country.trim())
  if (from) params.set('from', from)
  if (to) params.set('to', to)
  if (min_sessions !== '' && min_sessions != null) params.set('min_sessions', String(min_sessions))
  if (max_sessions !== '' && max_sessions != null) params.set('max_sessions', String(max_sessions))
  if (kyc) params.set('kyc', kyc)
  const res = await adminFetch(`/admin/users?${params.toString()}`)
  const data = await res.json()
  if (!res.ok || data?.status === 'fail') {
    throw new Error(data?.error || data?.message || 'Failed to load users')
  }
  const payload = data?.data || {}
  return {
    items: (payload.items || []).map(row => ({ ...row, id: row._id || row.id })),
    total: payload.total ?? 0,
    page: payload.page ?? page,
    limit: payload.limit ?? limit,
    counts: payload.counts || null
  }
}

export async function updateTrainerCommission(payload) {
  const trainerId = payload.trainer_id
  const res = await adminFetch(`/admin/users/${trainerId}/commission`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || data?.status === 'fail') {
    throw new Error(data?.error || data?.message || 'Failed to update commission')
  }
  return data
}

export async function updateTrainerStatus(trainerId, status) {
  const res = await adminFetch(`/admin/users/${trainerId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || data?.status === 'fail') {
    throw new Error(data?.error || data?.message || 'Failed to update status')
  }
  return data
}

export async function deleteUser(userId) {
  const res = await adminFetch(`/admin/users/${userId}`, { method: 'DELETE' })
  const data = await res.json()
  if (!res.ok || data?.status === 'fail') {
    throw new Error(data?.error || 'Unable to delete user')
  }
  return data
}
