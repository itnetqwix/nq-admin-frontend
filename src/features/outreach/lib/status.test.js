import { describe, expect, it } from 'vitest'
import { HUMAN_STATUSES, PIPELINE, readiness, statusTone } from './status'

describe('statusTone', () => {
  it('maps known statuses to a tone', () => {
    expect(statusTone('blocked')).toBe('danger')
    expect(statusTone('do_not_contact')).toBe('danger')
    expect(statusTone('sent')).toBe('success')
    expect(statusTone('live')).toBe('success')
    expect(statusTone('needs_review')).toBe('warning')
    expect(statusTone('queued')).toBe('info')
  })
  it('falls back to neutral', () => {
    expect(statusTone('something_new')).toBe('neutral')
    expect(statusTone(undefined)).toBe('neutral')
  })
})

describe('readiness', () => {
  it('is ready when nothing is missing', () => {
    expect(readiness([])).toBe('ready')
    expect(readiness()).toBe('ready')
  })
  it('flags do not contact ahead of other gaps', () => {
    expect(readiness(['email', 'do not contact'])).toBe('do_not_contact')
  })
  it('lists missing items otherwise', () => {
    expect(readiness(['email'])).toBe('missing')
  })
})

describe('pipeline constants', () => {
  it('only lets people set statuses that exist in the pipeline', () => {
    HUMAN_STATUSES.forEach(s => expect(PIPELINE).toContain(s))
  })
})
