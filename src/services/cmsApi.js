import { adminFetch } from 'src/services/http'

const handle = async res => {
  const data = await res.json()
  if (!res.ok || String(data?.status ?? '').toLowerCase() === 'fail') {
    const msg = typeof data?.error === 'string' ? data.error : data?.error?.message || 'Request failed'
    const err = new Error(msg)
    err.status = res.status
    err.retryAfter = res.headers.get('Retry-After')
    throw err
  }
  return data?.data ?? data?.result ?? data
}

/** Full envelope when page handlers expect data at top level. */
const handleEnvelope = async res => {
  const data = await res.json()
  if (!res.ok || String(data?.status ?? '').toLowerCase() === 'fail') {
    const msg = typeof data?.error === 'string' ? data.error : data?.error?.message || 'Request failed'
    throw new Error(msg)
  }
  return data
}

const qs = query => {
  const p = new URLSearchParams()
  Object.entries(query || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') p.set(k, String(v))
  })
  const s = p.toString()
  return s ? `?${s}` : ''
}

export const getCmsSummary = () => adminFetch('/admin/cms/summary').then(handle)

export const getCmsAssetHealth = () => adminFetch('/admin/cms/asset-health').then(handle)

export const listBanners = (query = {}) => adminFetch(`/admin/banners${qs(query)}`).then(handle)

export const createBanner = body =>
  adminFetch('/admin/banners', { method: 'POST', body: JSON.stringify(body) }).then(handle)

export const updateBanner = (id, body) =>
  adminFetch(`/admin/banners/${id}`, { method: 'PATCH', body: JSON.stringify(body) }).then(handle)

export const toggleBanner = id => adminFetch(`/admin/banners/${id}/toggle`, { method: 'PATCH' }).then(handle)

export const deleteBanner = id => adminFetch(`/admin/banners/${id}`, { method: 'DELETE' }).then(handle)

export const listTips = (query = {}) => adminFetch(`/admin/tips${qs(query)}`).then(handle)

export const createTip = body =>
  adminFetch('/admin/tips', { method: 'POST', body: JSON.stringify(body) }).then(handle)

export const updateTip = (id, body) =>
  adminFetch(`/admin/tips/${id}`, { method: 'PATCH', body: JSON.stringify(body) }).then(handle)

export const toggleTip = id => adminFetch(`/admin/tips/${id}/toggle`, { method: 'PATCH' }).then(handle)

export const deleteTip = id => adminFetch(`/admin/tips/${id}`, { method: 'DELETE' }).then(handle)

/* ── Blog / CMS pages ─────────────────────────────────────────────── */

export const listCmsPages = async (query = {}) => {
  const q = new URLSearchParams()
  Object.entries(query).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') q.set(k, String(v))
  })
  const suffix = q.toString() ? `?${q.toString()}` : ''
  const envelope = await adminFetch(`/admin/cms/pages${suffix}`).then(handleEnvelope)
  const payload = envelope?.data || {}
  return {
    items: payload.items || [],
    total: payload.total ?? 0,
    page: payload.page ?? 1,
    limit: payload.limit ?? 25,
    counts: payload.counts || null
  }
}

export const getCmsPage = async id => {
  const envelope = await adminFetch(`/admin/cms/pages/${id}`).then(handleEnvelope)
  return envelope?.data
}

export const createCmsPage = async body =>
  adminFetch('/admin/cms/pages', {
    method: 'POST',
    body: JSON.stringify(body)
  }).then(handleEnvelope)

export const updateCmsPage = async (id, body) =>
  adminFetch(`/admin/cms/pages/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body)
  }).then(handleEnvelope)

export const toggleCmsPage = async id =>
  adminFetch(`/admin/cms/pages/${id}/toggle`, { method: 'PATCH' }).then(handleEnvelope)

export const deleteCmsPage = async id =>
  adminFetch(`/admin/cms/pages/${id}`, { method: 'DELETE' }).then(handleEnvelope)

/* ── FAQ ──────────────────────────────────────────────────────────── */

export const getAdminFaq = async () => adminFetch('/admin/cms/faq').then(handleEnvelope)

export const publishAdminFaq = async body =>
  adminFetch('/admin/cms/faq', {
    method: 'PUT',
    body: JSON.stringify(body)
  }).then(handleEnvelope)

export const saveFaqDraft = async body =>
  adminFetch('/admin/cms/faq/draft', {
    method: 'PATCH',
    body: JSON.stringify(body)
  }).then(handleEnvelope)

export const publishFaq = async (body = {}) =>
  adminFetch('/admin/cms/faq/publish', {
    method: 'POST',
    body: JSON.stringify(body)
  }).then(handleEnvelope)

export const seedAdminFaq = async (body = {}) =>
  adminFetch('/admin/cms/faq/seed', {
    method: 'POST',
    body: JSON.stringify(body)
  }).then(handleEnvelope)

/* ── Legal ────────────────────────────────────────────────────────── */

export const listLegalDocuments = async () => adminFetch('/admin/cms/legal').then(handleEnvelope)

export const upsertLegalDocument = async (slug, body) =>
  adminFetch(`/admin/cms/legal/${slug}`, {
    method: 'PUT',
    body: JSON.stringify(body)
  }).then(handleEnvelope)

export const saveLegalDraft = async (slug, body) =>
  adminFetch(`/admin/cms/legal/${slug}/draft`, {
    method: 'PATCH',
    body: JSON.stringify(body)
  }).then(handleEnvelope)

export const getLegalNotifyCount = async () => adminFetch('/admin/cms/legal/notify-count').then(handleEnvelope)

export const publishLegal = async (slug, body = {}) =>
  adminFetch(`/admin/cms/legal/${slug}/publish`, {
    method: 'POST',
    body: JSON.stringify(body)
  }).then(handleEnvelope)

export const seedLegalDocuments = async (body = {}) =>
  adminFetch('/admin/cms/legal/seed', {
    method: 'POST',
    body: JSON.stringify(body)
  }).then(handleEnvelope)

/** Presign → PUT with progress. Returns public mediaUrl. */
export function uploadCmsAsset(file, kind = 'banners', onProgress) {
  const max = 5 * 1024 * 1024
  const allowed = ['image/jpeg', 'image/png', 'image/webp']
  if (!file) return Promise.reject(new Error('No file'))
  if (!allowed.includes(file.type)) {
    return Promise.reject(new Error('Use JPEG, PNG, or WebP'))
  }
  if (file.size > max) {
    return Promise.reject(new Error('Image must be ≤ 5 MB'))
  }

  // onProgress may be omitted when called as uploadCmsAsset(file, kind)
  const progressCb = typeof onProgress === 'function' ? onProgress : null

  return adminFetch('/admin/cms/asset-presign', {
    method: 'POST',
    body: JSON.stringify({
      kind,
      contentType: file.type,
      fileSizeBytes: file.size,
      fileName: file.name
    })
  })
    .then(handle)
    .then(
      ({ uploadUrl, mediaUrl, expiresIn, key }) =>
        new Promise((resolve, reject) => {
          if (!uploadUrl || !mediaUrl) {
            reject(new Error('Presign response missing upload URL.'))
            return
          }
          const xhr = new XMLHttpRequest()
          xhr.open('PUT', uploadUrl)
          xhr.setRequestHeader('Content-Type', file.type)
          xhr.upload.onprogress = e => {
            if (e.lengthComputable && progressCb) progressCb(Math.round((e.loaded / e.total) * 100))
          }
          xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              resolve({ mediaUrl, expiresIn, key })
            } else {
              reject(new Error(`S3 upload failed (${xhr.status})`))
            }
          }
          xhr.onerror = () => reject(new Error('S3 upload network error — retry'))
          xhr.send(file)
        })
    )
}
