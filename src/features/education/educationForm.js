export const EMPTY_FORM = {
  title: '',
  description: '',
  type: 'pdf',
  url: '',
  thumbnailUrl: '',
  category: 'General',
  audience: 'trainer',
  order: '0',
  published: true
}

export function formFromRow(row) {
  return {
    title: row.title || '',
    description: row.description || '',
    type: row.type || 'pdf',
    url: row.url || '',
    thumbnailUrl: row.thumbnailUrl || '',
    category: row.category || 'General',
    audience: row.audience || 'trainer',
    order: String(row.order ?? 0),
    published: row.published !== false
  }
}

const isHttpUrl = v => /^https?:\/\/\S+$/i.test(String(v).trim())

/** Returns an error message, or '' when the form is fine to send. Mirrors the server rules. */
export function validateForm(form) {
  if (!form.title.trim()) return 'Title is required.'
  if (form.url.trim() && !isHttpUrl(form.url)) return 'URL must start with http:// or https://'
  if (form.thumbnailUrl.trim() && !isHttpUrl(form.thumbnailUrl)) return 'Thumbnail URL must start with http:// or https://'
  if (form.published && !form.url.trim()) return 'A published resource needs a URL. Add one, or turn Published off.'
  const order = Number(form.order)
  if (form.order.trim() === '' || !Number.isInteger(order)) return 'Order must be a whole number.'
  return ''
}

export function bodyFromForm(form) {
  return {
    title: form.title.trim(),
    description: form.description.trim(),
    type: form.type,
    url: form.url.trim(),
    thumbnailUrl: form.thumbnailUrl.trim() || null,
    category: form.category.trim() || 'General',
    audience: form.audience,
    order: Number(form.order),
    published: form.published
  }
}
