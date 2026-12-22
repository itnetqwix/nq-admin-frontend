import { describe, expect, it } from 'vitest'
import { describeLastPass, runPassMessage } from './scheduler'

describe('runPassMessage', () => {
  it('reports counts, defaulting missing parts to zero', () => {
    expect(runPassMessage({ queue: { sent: 2, waiting: 1 }, poll: { replies: 3 } })).toBe('Sent 2, waiting 1, read 3 replies.')
    expect(runPassMessage({})).toBe('Sent 0, waiting 0, read 0 replies.')
  })
})

describe('describeLastPass', () => {
  it('describes queue, inbox and error parts', () => {
    const t = describeLastPass({ at: '2026-12-21T10:00:00Z', queue: { sent: 1, waiting: 2, returned: 3 }, poll: { replies: 4, bounces: 5 }, error: 'boom' })
    expect(t).toContain('sent 1, waiting 2, returned to review 3')
    expect(t).toContain('; inbox: 4 replies, 5 bounces')
    expect(t).toContain(' · boom')
  })
  it('says so when there is no queue result', () => {
    expect(describeLastPass({ at: '2026-12-21T10:00:00Z' })).toContain('no queue result')
  })
})
