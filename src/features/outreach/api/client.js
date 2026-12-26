import { adminFetch } from 'src/services/http'

/**
 * Client for the PR & Outreach API (part of the NetQwix backend, under /outreach). It uses the admin session like every
 * other admin page: adminFetch adds the base URL and token and refreshes it. The server decides what each person may do.
 */
export class OutreachError extends Error {
  constructor(message, status, data) {
    super(message)
    this.status = status
    this.data = data
  }
}

async function send(method, path, body) {
  try {
    return await adminFetch(`/outreach${path}`, { method, body: body === undefined ? undefined : JSON.stringify(body) })
  } catch (e) {
    throw new OutreachError('Could not reach the server. Check your connection and try again.', 0, {})
  }
}

const readJson = async res => {
  try {
    return await res.json()
  } catch {
    return {}
  }
}

/** JSON request. Throws OutreachError with the server's plain-language message (and `data.reasons` when a send is refused). */
export async function outreachFetch(method, path, body) {
  const res = await send(method, path, body)
  const data = await readJson(res)
  if (!res.ok) throw new OutreachError(data.error || `Error ${res.status}`, res.status, data)
  return data
}

/** Download a file (PDF, CSV) and open or save it. */
export async function outreachDownload(path, filename, { open = false } = {}) {
  const res = await send('GET', path)
  if (!res.ok) {
    const data = await readJson(res)
    throw new OutreachError(data.error || 'Could not open the file.', res.status, data)
  }
  const url = URL.createObjectURL(await res.blob())
  if (open) window.open(url, '_blank', 'noopener')
  else {
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
  }
}

/** Message to show a person, including the exact reasons when a send or booking is refused. */
export const errorText = e => (e?.data?.reasons?.length ? `${e.message}\n- ${e.data.reasons.join('\n- ')}` : e?.message || 'Something went wrong')
