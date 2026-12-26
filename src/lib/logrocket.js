import LogRocket from 'logrocket'

export const LOGROCKET_SESSION_HEADER = 'X-LogRocket-URL'
const DEFAULT_APP_ID = 'kzg9vc/netqwix'

// Passwords, one-time codes, TOTP secrets, recovery codes and tokens travel in these bodies.
const SECRET_URL = /\/(auth|user\/2fa)\//

const redactToken = url => String(url || '').replace(/([?&]token=)[^&#]+/g, '$1redacted')

export function sanitizeRequest(request) {
  const headers = { ...request.headers }
  if (headers.authorization) headers.authorization = ''
  if (headers.Authorization) headers.Authorization = ''
  const body = SECRET_URL.test(request.url || '') ? undefined : request.body

  return { ...request, headers, body }
}

export function sanitizeResponse(response) {
  // LogRocket does not always give the response its URL, so also match on the body's own keys.
  const secret =
    SECRET_URL.test(response.url || '') ||
    /"(access_token|refresh_token|challenge_token|otpauthUrl|recoveryCodes|secret)"/.test(String(response.body || ''))

  return secret ? { ...response, body: undefined } : response
}

function readAppId() {
  return String(process.env.NEXT_PUBLIC_LOGROCKET_APP_ID ?? DEFAULT_APP_ID)
    .replace(/^['"]|['"]$/g, '')
    .trim()
}

export function initLogRocket() {
  const appId = readAppId()
  if (!appId || typeof window === 'undefined') return

  try {
    LogRocket.init(appId, {
      network: { requestSanitizer: sanitizeRequest, responseSanitizer: sanitizeResponse },
      browser: { urlSanitizer: redactToken }
    })
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') {
      // eslint-disable-next-line no-console
      console.warn('[LogRocket] init failed:', err)
    }
  }
}

export function getLogRocketSessionUrlSync() {
  if (typeof window === 'undefined') return null
  try {
    const sync = LogRocket.sessionURL
    return typeof sync === 'string' && sync.trim() ? sync.trim() : null
  } catch {
    return null
  }
}

export function identifyLogRocketUser(user) {
  if (!user || typeof window === 'undefined') return

  const userId = String(user._id ?? user.id ?? '').trim()
  if (!userId) return

  try {
    LogRocket.identify(userId, {
      email: user.email ? String(user.email) : undefined,
      name: String(user.fullname ?? user.fullName ?? '').trim() || undefined,
      accountType: String(user.account_type ?? user.accountType ?? '').trim() || undefined
    })
  } catch {
    // SDK still warming up.
  }
}

export function clearLogRocketUser() {
  if (typeof window === 'undefined') return
  try {
    LogRocket.identify(null)
  } catch {
    // ignore
  }
}
