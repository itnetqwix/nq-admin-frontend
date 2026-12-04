import { describe, expect, it } from 'vitest'
import { dailyTrend, eventLabel, funnelRows, isEmptyPosthog, posthogTiles, screenLabel, sourceLabel } from './posthogView'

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
