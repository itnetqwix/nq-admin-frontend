import { describe, expect, it } from 'vitest'
import { acceptBody, asList, buildRunInput, canAccept, flagsOf, formatMs, inputLines, proposalLinks, proposalsPath, rejectBody, runTone, totalTokens } from './helpers'

describe('agent helpers', () => {
  it('maps run status to a tone', () => {
    expect(runTone('running')).toBe('info')
    expect(runTone('done')).toBe('success')
    expect(runTone('failed')).toBe('danger')
    expect(runTone('stopped')).toBe('warning')
    expect(runTone('weird')).toBe('neutral')
  })
  it('formats durations', () => {
    expect(formatMs(850)).toBe('850 ms')
    expect(formatMs(2400)).toBe('2.4 s')
    expect(formatMs(65_000)).toBe('1 m 5 s')
    expect(formatMs(null)).toBe('')
  })
  it('adds up tokens', () => {
    expect(totalTokens({ input: 10, output: 5 })).toBe(15)
    expect(totalTokens(undefined)).toBe(0)
  })
  it('builds brief input', () => {
    expect(buildRunInput('brief', { focus: '  ' })).toEqual({ input: {} })
    expect(buildRunInput('brief', { focus: ' golf ' })).toEqual({ input: { focus: 'golf' } })
  })
  it('validates scout input', () => {
    expect(buildRunInput('scout', { brief: 'short', count: 3 }).error).toBeTruthy()
    expect(buildRunInput('scout', { brief: 'golf podcasts in the UK', count: 9 }).error).toBeTruthy()
    expect(buildRunInput('scout', { brief: 'golf podcasts in the UK', count: 3, channel: 'nope' }).error).toBeTruthy()
    expect(buildRunInput('scout', { brief: 'golf podcasts in the UK', count: '3', channel: 'podcast', region: ' UK ' })).toEqual({
      input: { brief: 'golf podcasts in the UK', count: 3, channel: 'podcast', region: 'UK' }
    })
  })
  it('builds prep input', () => {
    expect(buildRunInput('prep', { template: 'A' }).error).toBeTruthy()
    expect(buildRunInput('prep', { outletId: 'o1', template: 'Z' }).error).toBeTruthy()
    expect(buildRunInput('prep', { outletId: 'o1', template: 'F' })).toEqual({ input: { outletId: 'o1', template: 'F' } })
  })
  it('lists input lines as text', () => {
    expect(inputLines({ a: 'x', b: 2, c: '', d: null })).toEqual([['a', 'x'], ['b', '2']])
    expect(inputLines(null)).toEqual([])
  })
  it('tolerates malformed output', () => {
    expect(asList('x')).toEqual([])
    expect(flagsOf(undefined)).toEqual([])
    expect(flagsOf({ flags: ['a', { b: 1 }] })).toEqual(['a', '{"b":1}'])
  })
  it('only gives hrefs to safe urls and de-duplicates', () => {
    const links = proposalLinks({ evidenceUrls: ['https://a.com', 'javascript:alert(1)', 'https://a.com'], payload: { sourceUrl: 'https://a.com' } })
    expect(links).toEqual([{ url: 'https://a.com', href: 'https://a.com' }, { url: 'javascript:alert(1)', href: null }])
  })
  it('requires verification to accept a contact', () => {
    const c = { kind: 'contact', payload: { sourceUrl: 'https://a.com/contact' } }
    expect(canAccept(c, false)).toBe(false)
    expect(canAccept(c, true)).toBe(true)
    expect(canAccept({ kind: 'contact', payload: { sourceUrl: 'javascript:x' } }, true)).toBe(false)
    expect(canAccept({ kind: 'outlet', payload: {} }, false)).toBe(true)
    expect(acceptBody(c, true)).toEqual({ verified: true })
    expect(acceptBody({ kind: 'outlet' }, true)).toEqual({})
  })
  it('builds reject body and proposal paths', () => {
    expect(rejectBody(' ')).toEqual({})
    expect(rejectBody(' no ')).toEqual({ note: 'no' })
    expect(proposalsPath('accepted')).toBe('/proposals?status=accepted')
    expect(proposalsPath('x')).toBe('/proposals?status=pending')
  })
})
