/** Never put an untrusted string in an href without this. Only absolute http(s) URLs pass. */
export const safeUrl = u => (/^https?:\/\//i.test(u || '') ? u : null)
