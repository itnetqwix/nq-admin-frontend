import { adminFetch } from 'src/services/http'

const toQuery = (query = {}) => {
  const params = new URLSearchParams()
  Object.entries(query).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') params.set(k, String(v))
  })
  const s = params.toString()
  return s ? `?${s}` : ''
}

const parse = async res => {
  const ct = res.headers.get('content-type') || ''
  if (ct.includes('text/csv')) {
    const text = await res.text()
    if (!res.ok) throw new Error('Export failed')
    return text
  }
  let data = null
  try {
    data = await res.json()
  } catch {
    data = null
  }
  if (res.status === 404) {
    throw new Error(
      'This admin API route is missing on the server. Redeploy nq-backend (logs / roles endpoints).'
    )
  }
  if (!res.ok || String(data?.status).toLowerCase() === 'fail') {
    throw new Error(data?.error || data?.message || `Request failed (${res.status})`)
  }
  return data?.data ?? data?.result ?? data
}

export async function getDashboardSummary() {
  const res = await adminFetch('/admin/dashboard/summary')
  return parse(res)
}

export async function getApiLogs(query = {}) {
  const res = await adminFetch(`/admin/logs/api${toQuery(query)}`)
  return parse(res)
}

export async function getSecurityLogs(query = {}) {
  const res = await adminFetch(`/admin/logs/security${toQuery(query)}`)
  return parse(res)
}

export async function getNotificationLogs(query = {}) {
  const res = await adminFetch(`/admin/logs/notifications${toQuery(query)}`)
  return parse(res)
}

export async function getFileLogs(query = {}) {
  const res = await adminFetch(`/admin/logs/files${toQuery(query)}`)
  return parse(res)
}

export async function getLoginHistory(query = {}) {
  const res = await adminFetch(`/admin/logs/login-history${toQuery(query)}`)
  return parse(res)
}

export async function getAdminAccessLogs(query = {}) {
  const res = await adminFetch(`/admin/logs/admin-access${toQuery(query)}`)
  return parse(res)
}

export async function exportLogs(kind = 'activity', limit = 500, filters = {}) {
  const res = await adminFetch('/admin/logs/export', {
    method: 'POST',
    body: JSON.stringify({ kind, limit, filters })
  })
  const csv = await parse(res)
  const blob = new Blob([csv], { type: 'text/csv' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `logs-${kind}-${Date.now()}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
}

export async function getRolesMatrix() {
  const res = await adminFetch('/admin/roles/matrix')
  return parse(res)
}

export async function listAdminRoles() {
  const res = await adminFetch('/admin/roles/admins')
  return parse(res)
}

export async function inviteAdmin({ email, fullname, admin_role }) {
  const res = await adminFetch('/admin/roles/invite', {
    method: 'POST',
    body: JSON.stringify({
      email: String(email || '').trim().toLowerCase(),
      fullname: String(fullname || '').trim() || undefined,
      admin_role: admin_role || 'Admin'
    })
  })
  return parse(res)
}

export async function assignAdminRole(userId, admin_role) {
  const res = await adminFetch(`/admin/roles/admins/${userId}`, {
    method: 'POST',
    body: JSON.stringify({ admin_role })
  })
  return parse(res)
}

export async function updateAdminPermissions(userId, permissions) {
  const res = await adminFetch(`/admin/roles/admins/${userId}/permissions`, {
    method: 'PATCH',
    body: JSON.stringify({ permissions })
  })
  return parse(res)
}

export async function createCustomRole({ name, label, permissions }) {
  const res = await adminFetch('/admin/roles/custom', {
    method: 'POST',
    body: JSON.stringify({ name, label, permissions })
  })
  return parse(res)
}

export async function updateCustomRole(name, { label, permissions, push_to_assigned = true }) {
  const res = await adminFetch(`/admin/roles/custom/${encodeURIComponent(name)}`, {
    method: 'PATCH',
    body: JSON.stringify({ label, permissions, push_to_assigned })
  })
  return parse(res)
}

export async function deleteCustomRole(name) {
  const res = await adminFetch(`/admin/roles/custom/${encodeURIComponent(name)}`, {
    method: 'DELETE'
  })
  return parse(res)
}

export async function getAdminNavPreferences() {
  const res = await adminFetch('/admin/me/preferences')
  return parse(res)
}

export async function putAdminNavPreferences(nav_favorites) {
  const res = await adminFetch('/admin/me/preferences', {
    method: 'PUT',
    body: JSON.stringify({ nav_favorites })
  })
  return parse(res)
}

/** Partial preferences update — pass only keys you change. */
export async function putAdminPreferences(partial) {
  const res = await adminFetch('/admin/me/preferences', {
    method: 'PUT',
    body: JSON.stringify(partial || {})
  })
  return parse(res)
}
