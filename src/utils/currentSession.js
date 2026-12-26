/**
 * The API names the signed-in session in the access token's `sid` claim. It stays the same when the
 * refresh token rotates. Read it to mark "this device" and to keep it when signing out the others.
 * The token is only decoded here, never trusted: the server checks it on every request.
 */
export function sessionIdFromAccessToken(token) {
  try {
    const part = String(token || '').split('.')[1]
    if (!part) return ''
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')))

    return String(payload?.sid || '')
  } catch {
    return ''
  }
}
