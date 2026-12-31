import { describe, expect, it } from 'vitest'
import { EMPTY_FORM, bodyFromForm, formFromRow, validateForm } from './educationForm'

const ok = { ...EMPTY_FORM, title: 'Your first week', url: 'https://data.netqwix.com/a.pdf' }

describe('educationForm', () => {
  it('accepts a complete form', () => {
    expect(validateForm(ok)).toBe('')
  })

  it('requires a title', () => {
    expect(validateForm({ ...ok, title: '  ' })).toMatch(/title/i)
  })

  it('refuses to publish without a URL but allows an unpublished placeholder', () => {
    expect(validateForm({ ...ok, url: '' })).toMatch(/needs a URL/i)
    expect(validateForm({ ...ok, url: '', published: false })).toBe('')
  })

  it('rejects non-http URLs and non-integer order', () => {
    expect(validateForm({ ...ok, url: 'javascript:alert(1)' })).toMatch(/http/)
    expect(validateForm({ ...ok, thumbnailUrl: 'ftp://x' })).toMatch(/Thumbnail/)
    expect(validateForm({ ...ok, order: '1.5' })).toMatch(/whole number/)
    expect(validateForm({ ...ok, order: '' })).toMatch(/whole number/)
  })

  it('builds the API body: trimmed, numeric order, null thumbnail', () => {
    expect(bodyFromForm({ ...ok, title: ' T ', category: ' ', order: '3' })).toMatchObject({
      title: 'T',
      category: 'General',
      order: 3,
      thumbnailUrl: null,
      published: true
    })
  })

  it('round-trips a stored row', () => {
    const f = formFromRow({ title: 'a', type: 'video', url: 'https://x.com/v', order: 5, published: false, audience: 'all' })
    expect(f).toMatchObject({ type: 'video', order: '5', published: false, audience: 'all', category: 'General' })
  })
})
