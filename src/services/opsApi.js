import { adminFetch } from 'src/services/http'

const parse = async res => {
  const data = await res.json()
  if (!res.ok) throw new Error(data?.message || data?.error || 'Request failed')
  return data?.data ?? data
}

export async function getOpsEvents(query = {}) {
  const params = new URLSearchParams(query).toString()
  const res = await adminFetch(`/admin/ops-events?${params}`)
  return parse(res)
}

export async function getOpsEventsForUser(userId, query = {}) {
  const params = new URLSearchParams(query).toString()
  const res = await adminFetch(`/admin/ops-events/user/${userId}?${params}`)
  return parse(res)
}

export async function getOpsEventDetail(eventId) {
  const res = await adminFetch(`/admin/ops-events/${eventId}`)
  return parse(res)
}

export async function resolveOpsEvent(eventId, body) {
  const res = await adminFetch(`/admin/ops-events/${eventId}`, {
    method: 'PATCH',
    body: JSON.stringify(body)
  })
  return parse(res)
}

export async function getOpsStats() {
  const res = await adminFetch('/admin/ops-events/stats')
  return parse(res)
}

export async function runOpsBackfill(body = {}) {
  const res = await adminFetch('/admin/ops-events/backfill', {
    method: 'POST',
    body: JSON.stringify(body)
  })
  return parse(res)
}

export async function getOpsPlaybook() {
  const res = await adminFetch('/admin/ops-events/playbook')
  return parse(res)
}

export async function getLiveLessonLogs(query = {}) {
  const params = new URLSearchParams(query).toString()
  const res = await adminFetch(`/admin/live-lesson-logs?${params}`)
  return parse(res)
}

export async function getLiveLessonLogSession(sessionId) {
  const res = await adminFetch(`/admin/live-lesson-logs/${encodeURIComponent(sessionId)}`)
  return parse(res)
}

export async function getSentryProjects() {
  const res = await adminFetch('/admin/sentry/projects')
  return parse(res)
}

export async function getSentryIssues(query = {}) {
  const params = new URLSearchParams(query).toString()
  const res = await adminFetch(`/admin/sentry/issues?${params}`)
  return parse(res)
}

export async function getSentryIssueEvents(issueId, query = {}) {
  const params = new URLSearchParams(query).toString()
  const res = await adminFetch(`/admin/sentry/issues/${encodeURIComponent(issueId)}/events?${params}`)
  return parse(res)
}

export async function getSentryEvent(project, eventId) {
  const res = await adminFetch(
    `/admin/sentry/projects/${encodeURIComponent(project)}/events/${encodeURIComponent(eventId)}`
  )
  return parse(res)
}
