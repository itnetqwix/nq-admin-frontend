import { describe, expect, it } from 'vitest'
import {
  aiSummary,
  dailyTrend,
  errorSummary,
  eventLabel,
  formatMs,
  formatUsd,
  funnelRows,
  isEmptyPosthog,
  posthogTiles,
  screenLabel,
  sourceLabel,
  webVitalRows
} from './posthogView'

describe('labels', () => {
  it('uses plain words', () => {
    expect(eventLabel('$pageview')).toBe('Page views')
    expect(eventLabel('plan_nudge_shown')).toBe('Plan nudge shown')
    expect(sourceLabel('$direct')).toBe('Direct visit')
    expect(sourceLabel('www.google.com')).toBe('Google.com')
    expect(sourceLabel('instagram')).toBe('Instagram')
  })
})

describe('screenLabel', () => {
  it('splits route names into words', () => {
    expect(screenLabel('TrainerProfile')).toBe('Trainer Profile')
    expect(screenLabel('Home')).toBe('Home')
    expect(screenLabel(null)).toBe('Unknown')
  })
})

describe('posthogTiles', () => {
  it('is empty until PostHog is configured', () => {
    expect(posthogTiles({ configured: false })).toEqual([])
    expect(posthogTiles(undefined)).toEqual([])
  })
  it('formats the totals', () => {
    const tiles = posthogTiles({ configured: true, days: 30, totals: { users: 1200, sessions: 3400, pageviews: 9000, events: 15000 } })
    expect(tiles.map(t => t.value)).toEqual(['1,200', '3,400', '9,000', '15,000', '—', '—'])
  })
  it('shows app opens and installs when the app reports them', () => {
    const tiles = posthogTiles({ configured: true, days: 7, totals: {}, app: { opens: 60, openers: 15, installs: 4, updates: 2 } })
    expect(tiles.find(t => t.key === 'opens')).toMatchObject({ value: '60', hint: '15 people' })
    expect(tiles.find(t => t.key === 'installs')).toMatchObject({ value: '4', hint: '2 updates' })
  })
})

describe('funnelRows', () => {
  it('computes shares of the first and previous step', () => {
    const rows = funnelRows([
      { event: 'trainer_profile_viewed', users: 100 },
      { event: 'slot_selected', users: 40 },
      { event: 'checkout_started', users: 0 }
    ])
    expect(rows[0]).toMatchObject({ label: 'Viewed a coach profile', ofFirst: 1, ofPrevious: null })
    expect(rows[1]).toMatchObject({ ofFirst: 0.4, ofPrevious: 0.4 })
    expect(rows[2]).toMatchObject({ ofFirst: 0, ofPrevious: 0 })
  })
  it('never divides by zero', () => {
    const rows = funnelRows([{ event: 'trainer_profile_viewed', users: 0 }, { event: 'slot_selected', users: 0 }])
    expect(rows.every(r => r.ofFirst === null)).toBe(true)
    expect(rows[1].ofPrevious).toBeNull()
  })
})

describe('trend / empty', () => {
  it('splits the daily rows into chart series', () => {
    expect(dailyTrend([{ day: '2026-12-03', users: 2, pageviews: 5 }])).toEqual({
      categories: ['2026-12-03'],
      series: [{ name: 'People', data: [2] }, { name: 'Page views', data: [5] }]
    })
  })
  it('flags a connected project with no data yet', () => {
    expect(isEmptyPosthog({ configured: true, totals: { events: 0 } })).toBe(true)
    expect(isEmptyPosthog({ configured: true, totals: { events: 3 } })).toBe(false)
    expect(isEmptyPosthog({ configured: false })).toBe(false)
  })
})

describe('webVitalRows', () => {
  it('scores good, needs-improvement, poor, and missing vitals', () => {
    const rows = webVitalRows({ samples: 12, lcpMs: 1900, inpMs: 280, cls: 0.31, fcpMs: null })
    expect(rows.find(r => r.key === 'lcp')).toMatchObject({ value: '1.90 s', status: 'good', statusLabel: 'Good' })
    expect(rows.find(r => r.key === 'inp')).toMatchObject({ value: '280 ms', status: 'needs-improvement', statusLabel: 'Needs work' })
    expect(rows.find(r => r.key === 'cls')).toMatchObject({ value: '0.310', status: 'poor', statusLabel: 'Poor' })
    expect(rows.find(r => r.key === 'fcp')).toMatchObject({ value: '—', status: 'empty', statusLabel: 'No data' })
  })
})

describe('errorSummary / aiSummary', () => {
  it('formats top exceptions cleanly', () => {
    const summary = errorSummary({
      total: 42,
      users: 7,
      issues: 3,
      top: [{ type: 'TypeError', message: 'Cannot read x', issueId: 'iss_1', total: 30, users: 5 }]
    })
    expect(summary).toMatchObject({ total: 42, users: 7, issues: 3 })
    expect(summary.top[0]).toMatchObject({ label: 'TypeError: Cannot read x', totalLabel: '30', usersLabel: '5' })
  })

  it('formats AI usage, cost, latency, and feature breakdown', () => {
    expect(formatUsd(0.0042)).toBe('$0.0042')
    expect(formatUsd(1.234)).toBe('$1.23')
    expect(formatMs(420)).toBe('420 ms')
    expect(formatMs(1450)).toBe('1.45 s')

    const summary = aiSummary({
      calls: 25,
      inputTokens: 12000,
      outputTokens: 3000,
      costUsd: 0.046,
      avgLatencyMs: 850,
      errors: 1,
      byFeature: [{ feature: 'zizzy_chat', model: 'gpt-4o-mini', calls: 20, costUsd: 0.0082, errors: 1 }]
    })
    expect(summary).toMatchObject({
      callsLabel: '25',
      tokensLabel: '15,000',
      costLabel: '$0.05',
      latencyLabel: '850 ms',
      errorsLabel: '1'
    })
    expect(summary.byFeature[0]).toMatchObject({
      feature: 'Zizzy chat',
      model: 'gpt-4o-mini',
      callsLabel: '20',
      costLabel: '$0.0082',
      errorsLabel: '1'
    })
  })
})
