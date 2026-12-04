/**
 * Converts raw HTTP, network, or backend errors into calm, human-readable messages
 * while preserving technical metadata (status, code, requestId) for engineering support.
 */

const TECHNICAL_PATTERNS = [
  /failed to fetch/i,
  /networkerror/i,
  /load failed/i,
  /err_connection/i,
  /econnrefused/i,
  /unexpected token/i,
  /json\.parse/i,
  /cannot read propert/i,
  /typeerror:/i,
  /syntaxerror:/i,
  /cast to objectid failed/i,
  /mongoservererror/i,
  /e11000 duplicate key/i
]

function extractRawMessage(err) {
  if (!err) return ''
  if (typeof err === 'string') return err.trim()
  if (typeof err.message === 'string' && err.message.trim()) return err.message.trim()
  if (typeof err.error === 'string' && err.error.trim()) return err.error.trim()
  if (typeof err.error?.message === 'string' && err.error.message.trim()) return err.error.message.trim()
  if (typeof err.msg === 'string' && err.msg.trim()) return err.msg.trim()
  return ''
}

function isOpaqueTechnical(msg) {
  if (!msg) return true
  if (msg.length > 260) return true
  return TECHNICAL_PATTERNS.some(rx => rx.test(msg))
}

/**
 * Returns a structured, user-friendly error object:
 *   { title, message, status, code, requestId, technical }
 */
export function formatUserError(err, fallback = 'Something went wrong. Please try again.') {
  const raw = extractRawMessage(err)
  const status = Number(err?.status || err?.response?.status || 0) || 0
  const code = String(err?.code || err?.body?.error?.code || '').trim() || null
  const requestId = err?.requestId || err?.body?.requestId || null
  const retryAfter = err?.retryAfter || null

  // Network / offline
  if (
    code === 'NETWORK' ||
    /failed to fetch|networkerror|load failed|network error|err_connection|econnrefused/i.test(raw)
  ) {
    return {
      title: 'Connection issue',
      message: 'Unable to reach NetQwix servers. Check your internet connection and try again.',
      status: 0,
      code: 'NETWORK',
      requestId,
      technical: raw || 'Network request failed'
    }
  }

  // Timeout
  if (status === 408 || status === 504 || /timeout|timed out/i.test(raw)) {
    return {
      title: 'Request timed out',
      message: 'The server took too long to respond. Please try again in a moment.',
      status: status || 504,
      code,
      requestId,
      technical: raw || `HTTP ${status || 504}`
    }
  }

  // Session expired / unauthenticated
  if (status === 401) {
    const isInvalidCreds = /invalid|incorrect|wrong|password|email|credential/i.test(raw)
    return {
      title: isInvalidCreds ? 'Sign-in failed' : 'Session expired',
      message: isInvalidCreds
        ? 'The email or password you entered is incorrect. Please check and try again.'
        : 'Your session has expired for security. Please sign in again.',
      status: 401,
      code,
      requestId,
      technical: raw || 'HTTP 401 Unauthorized'
    }
  }

  // Forbidden / RBAC denied
  if (status === 403 || /disabled for your admin account|insufficient permission|forbidden/i.test(raw)) {
    return {
      title: 'Access restricted',
      message: "You don't have permission to perform this action. Contact a Super Admin if you need access.",
      status: status || 403,
      code,
      requestId,
      technical: raw || 'HTTP 403 Forbidden'
    }
  }

  // Not found
  if (status === 404) {
    return {
      title: 'Not found',
      message: 'This record or endpoint could not be found. It may have been removed or moved.',
      status: 404,
      code,
      requestId,
      technical: raw || 'HTTP 404 Not Found'
    }
  }

  // Rate limited
  if (status === 429 || /too many requests|rate limit/i.test(raw)) {
    const waitHint = retryAfter ? ` Please wait ${retryAfter}s and try again.` : ' Please wait a moment and try again.'
    return {
      title: 'Too many requests',
      message: `You're making requests too quickly.${waitHint}`,
      status: 429,
      code,
      requestId,
      technical: raw || 'HTTP 429 Too Many Requests'
    }
  }

  // Duplicate / conflict
  if (status === 409 || /e11000 duplicate key|already exists/i.test(raw)) {
    return {
      title: 'Already exists',
      message: !isOpaqueTechnical(raw) && raw ? raw : 'A record with these details already exists.',
      status: status || 409,
      code,
      requestId,
      technical: raw || 'HTTP 409 Conflict'
    }
  }

  // Server errors
  if (status >= 500) {
    return {
      title: 'Server error',
      message: 'Something went wrong on our side. Our team has been notified — please try again shortly.',
      status,
      code,
      requestId,
      technical: raw || `HTTP ${status}`
    }
  }

  // Clean 4xx validation or domain errors
  if (raw && !isOpaqueTechnical(raw)) {
    return {
      title: 'Action could not be completed',
      message: raw,
      status,
      code,
      requestId,
      technical: raw
    }
  }

  return {
    title: 'Something went wrong',
    message: fallback,
    status,
    code,
    requestId,
    technical: raw || fallback
  }
}

/** Convenience helper returning a single human-readable sentence. */
export function friendlyErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  return formatUserError(err, fallback).message
}
