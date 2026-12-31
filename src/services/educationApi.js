import { adminFetch } from 'src/services/http'

const handleRes = async response => {
  const data = await response.json()
  if (!response.ok || String(data?.status ?? '').toLowerCase() === 'fail') {
    const msg = typeof data?.error === 'string' ? data.error : data?.error?.message || 'Request failed'
    throw new Error(msg)
  }
  return data
}

/** Every item including unpublished: { status, data: Resource[], meta }. Not paged, so nothing is hidden. */
export const listEducationResources = async () => {
  const res = await adminFetch('/education/admin/resources', { method: 'GET' })
  return handleRes(res)
}

export const createEducationResource = async body => {
  const res = await adminFetch('/education/resources', { method: 'POST', body: JSON.stringify(body) })
  return handleRes(res)
}

export const updateEducationResource = async (id, body) => {
  const res = await adminFetch(`/education/resources/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(body)
  })
  return handleRes(res)
}

export const deleteEducationResource = async id => {
  const res = await adminFetch(`/education/resources/${encodeURIComponent(id)}`, { method: 'DELETE' })
  return handleRes(res)
}
