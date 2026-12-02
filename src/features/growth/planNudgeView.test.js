import { describe, expect, it } from 'vitest'
import { planNudgeNote, planNudgeRows } from './planNudgeView'

describe('planNudgeRows', () => {
  it('labels known triggers and title-cases unknown ones', () => {
    const rows = planNudgeRows({ rows: [{ trigger: 'recording', shown: 4 }, { trigger: 'novel', shown: 1 }] })
    expect(rows[0].label).toBe('Lesson recording (Free plan)')
    expect(rows[1].label).toBe('Novel')
  })
  it('tolerates empty data', () => {
    expect(planNudgeRows(undefined)).toEqual([])
    expect(planNudgeNote(undefined)).toBeNull()
  })
  it('explains attribution and flags truncation', () => {
    const note = planNudgeNote({ purchasesAttributed: 2, purchasesTotal: 5, truncated: true })
    expect(note).toContain('2 of 5 plan purchases')
    expect(note).toContain('100,000')
  })
})
