import fs from 'fs'
import path from 'path'
import { describe, expect, it } from 'vitest'

const SERVICES_DIR = path.resolve(__dirname)
const ALLOWED_RAW_FETCH = new Set(['http.js', 'adminAuthApi.js'])

describe('services HTTP transport contract', () => {
  it('routes every authenticated service through adminFetch/adminApi (no raw fetch or direct localStorage token reads)', () => {
    const files = fs
      .readdirSync(SERVICES_DIR)
      .filter(f => f.endsWith('.js') && !f.endsWith('.test.js') && !ALLOWED_RAW_FETCH.has(f))

    const violations = []
    for (const file of files) {
      const src = fs.readFileSync(path.join(SERVICES_DIR, file), 'utf8')
      if (/\bfetch\s*\(/.test(src)) violations.push(`${file}: raw fetch()`)
      if (/storageTokenKeyName/.test(src)) violations.push(`${file}: direct storageTokenKeyName read`)
    }
    expect(violations).toEqual([])
  })
})
