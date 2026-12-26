import { describe, expect, it } from 'vitest'
import { buildPatch, risksOf, weekdayList } from './form'

const values = { EMAIL_DRIVER: 'dry-run', SEND_HOUR_START: 8, SEND_WEEKDAYS: '2,3,4', SCHEDULER_ENABLED: false, UNSUBSCRIBE_MAILTO: '' }

describe('buildPatch', () => {
  it('sends only what really changed', () => {
    const draft = { EMAIL_DRIVER: 'dry-run', SEND_HOUR_START: '8', SEND_WEEKDAYS: '4,2,3', SCHEDULER_ENABLED: false, UNSUBSCRIBE_MAILTO: '' }
    expect(buildPatch(values, draft)).toEqual({ patch: {}, errors: {} })
  })

  it('turns numbers into numbers and null into a reset', () => {
    expect(buildPatch(values, { SEND_HOUR_START: '9', SENDER_NAME: null }).patch).toEqual({ SEND_HOUR_START: 9, SENDER_NAME: null })
  })

  it('will not send an empty number or no days at all', () => {
    const r = buildPatch(values, { SEND_HOUR_START: '', SEND_WEEKDAYS: '' })
    expect(r.patch).toEqual({})
    expect(Object.keys(r.errors)).toEqual(['SEND_HOUR_START', 'SEND_WEEKDAYS'])
  })

  it('reads day lists in any order', () => {
    expect(weekdayList('4, 0,4')).toEqual([0, 4])
  })
})

describe('risksOf', () => {
  it('asks before real email, automatic sending or an open gate', () => {
    expect(risksOf({ EMAIL_DRIVER: 'gmail', SCHEDULER_ENABLED: true, GATE_QUOTES_APPROVED: true })).toHaveLength(3)
  })

  it('asks before resetting one of those, since the server default is unknown', () => {
    expect(risksOf({ GATE_REFUND_WORDING_APPROVED: null })).toHaveLength(1)
  })

  it('does not ask when switching things off or changing anything else', () => {
    expect(risksOf({ EMAIL_DRIVER: 'dry-run', SCHEDULER_ENABLED: false, GATE_QUOTES_APPROVED: false, AGENTS_ENABLED: true })).toEqual([])
  })
})
