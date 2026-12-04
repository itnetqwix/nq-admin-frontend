import { adminFetch } from 'src/services/http'

async function parseJson(res) {
  const data = await res.json()
  if (!res.ok) throw new Error(data?.message || data?.error || 'Request failed')
  return data?.data ?? data
}

export async function getClipTaxonomyAdmin() {
  const res = await adminFetch('/admin/clip-categories')
  return parseJson(res)
}

export async function createClipCategory(name) {
  const res = await adminFetch('/admin/clip-categories', {
    method: 'POST',
    body: JSON.stringify({ name })
  })
  return parseJson(res)
}

export async function updateClipCategory(id, body) {
  const res = await adminFetch(`/admin/clip-categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body)
  })
  return parseJson(res)
}

export async function deleteClipCategory(id) {
  const res = await adminFetch(`/admin/clip-categories/${id}`, { method: 'DELETE' })
  return parseJson(res)
}

export async function createClipSubcategory(categoryId, name) {
  const res = await adminFetch('/admin/clip-subcategories', {
    method: 'POST',
    body: JSON.stringify({ category_id: categoryId, name })
  })
  return parseJson(res)
}

export async function updateClipSubcategory(id, body) {
  const res = await adminFetch(`/admin/clip-subcategories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body)
  })
  return parseJson(res)
}

export async function deleteClipSubcategory(id) {
  const res = await adminFetch(`/admin/clip-subcategories/${id}`, { method: 'DELETE' })
  return parseJson(res)
}

export async function listLibraryClipsPaged({ page = 1, limit = 24, search = '', category_id = '' } = {}) {
  const params = new URLSearchParams()
  params.set('page', String(page))
  params.set('limit', String(limit))
  if (search) params.set('search', search)
  if (category_id) params.set('category_id', category_id)
  const res = await adminFetch(`/admin/library/clips?${params}`)
  return parseJson(res)
}

export async function getLibraryClipsGrouped() {
  const res = await adminFetch('/admin/library/clips')
  return parseJson(res)
}

export async function presignLibraryClip(body) {
  const res = await adminFetch('/admin/library/clips/presign', {
    method: 'POST',
    body: JSON.stringify(body)
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data?.message || data?.error || 'Presign failed')
  if (!data?.videoUploadUrl || !data?.videoKey) {
    throw new Error('Invalid presign response from server')
  }
  return data
}

export async function confirmLibraryClip(body) {
  const res = await adminFetch('/admin/library/clips/confirm', {
    method: 'POST',
    body: JSON.stringify(body)
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data?.message || data?.error || 'Confirm failed')
  return data
}

export async function deleteLibraryClip(clipId) {
  const res = await adminFetch(`/admin/library/clips/${clipId}`, { method: 'DELETE' })
  return parseJson(res)
}

export async function updateLibraryClip(clipId, body) {
  const res = await adminFetch(`/admin/library/clips/${clipId}`, {
    method: 'PUT',
    body: JSON.stringify(body)
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data?.message || data?.error || 'Update failed')
  return data?.clip ?? data?.data ?? data
}

export async function getLibrarySubmissions(query = {}) {
  const params = new URLSearchParams(query).toString()
  const res = await adminFetch(`/admin/library-submissions?${params}`)
  return parseJson(res)
}

export async function getClipPlayUrl(clipId) {
  if (!clipId) throw new Error('Invalid clip id')
  const res = await adminFetch(`/admin/clip-play-url/${clipId}`)
  const data = await res.json()
  if (!res.ok) throw new Error(data?.error || data?.message || 'Could not load clip')
  return data?.result ?? data?.data ?? data
}

export async function approveLibrarySubmission(id, categoryId, subcategoryId) {
  const res = await adminFetch(`/admin/library-submissions/${id}/approve`, {
    method: 'POST',
    body: JSON.stringify({ category_id: categoryId, subcategory_id: subcategoryId })
  })
  return parseJson(res)
}

export async function rejectLibrarySubmission(id, reason) {
  const res = await adminFetch(`/admin/library-submissions/${id}/reject`, {
    method: 'POST',
    body: JSON.stringify({ reason })
  })
  return parseJson(res)
}

export async function markLibrarySubmissionUnderReview(id) {
  const res = await adminFetch(`/admin/library-submissions/${id}/under-review`, { method: 'POST' })
  return parseJson(res)
}

export async function rejectTraineeAccount(userId, reason) {
  const res = await adminFetch(`/admin/trainee-accounts/${userId}/reject`, {
    method: 'POST',
    body: JSON.stringify({ reason })
  })
  return parseJson(res)
}

export async function approveTraineeAccount(userId) {
  const res = await adminFetch(`/admin/trainee-accounts/${userId}/approve`, { method: 'POST' })
  return parseJson(res)
}

export async function getPendingTraineeAccounts(query = {}) {
  const params = new URLSearchParams(query).toString()
  const res = await adminFetch(`/admin/trainee-accounts/pending?${params}`)
  const data = await res.json()
  if (!res.ok) throw new Error(data?.message || data?.error || 'Failed to load pending trainees')
  return data?.data ?? data
}

export async function getPendingTraineeCount() {
  const res = await adminFetch('/admin/trainee-accounts/pending-count')
  const data = await res.json()
  if (!res.ok) throw new Error(data?.message || data?.error || 'Failed to load pending trainee count')
  return data?.data?.total ?? data?.total ?? 0
}
