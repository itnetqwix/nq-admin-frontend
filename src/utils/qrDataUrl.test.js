import { describe, expect, it } from 'vitest'
import { qrDataUrl } from './qrDataUrl'

describe('qrDataUrl', () => {
  it('draws the code locally as a data URL', () => {
    expect(qrDataUrl('otpauth://totp/NetQwix:a@b.co?secret=ABC&issuer=NetQwix')).toMatch(/^data:image\/gif;base64,/)
    expect(qrDataUrl('')).toBe('')
  })
})
