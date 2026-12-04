import { describe, expect, it } from 'vitest'
import { appLabel, cardLinks, categoryOptions, filterIntegrations, groupByCategory, statusMeta, summarize } from './integrationsView'

const items = [
  { id: 'sentry', name: 'Sentry', category: 'monitoring', categoryLabel: 'Monitoring and errors', purpose: 'Crash reports.', usedBy: ['api', 'mobile'], status: 'configured' },
  { id: 'stripe', name: 'Stripe', category: 'payments', categoryLabel: 'Payments', purpose: 'Wallet and payouts.', usedBy: ['api'], status: 'partial' },
  { id: 'redis', name: 'Redis', category: 'data', categoryLabel: 'Data and storage', purpose: 'Cache and queues.', usedBy: ['api'], note: 'Self-hosted on EC2.', status: 'not_configured' },
  { id: 'vercel', name: 'Vercel', category: 'hosting', categoryLabel: 'Hosting and delivery', purpose: 'Hosts the website.', usedBy: ['web', 'admin'], status: 'not_tracked' }
]

describe('filterIntegrations', () => {
  it('searches name, purpose, note and the app that uses it', () => {
    expect(filterIntegrations(items, { q: 'stripe' }).map(i => i.id)).toEqual(['stripe'])
    expect(filterIntegrations(items, { q: 'payouts' }).map(i => i.id)).toEqual(['stripe'])
    expect(filterIntegrations(items, { q: 'self-hosted' }).map(i => i.id)).toEqual(['redis'])
    expect(filterIntegrations(items, { q: 'mobile app' }).map(i => i.id)).toEqual(['sentry'])
    expect(filterIntegrations(items, { q: 'website' }).map(i => i.id)).toEqual(['vercel'])
  })
  it('filters by category and combines it with search', () => {
    expect(filterIntegrations(items, { category: 'data' }).map(i => i.id)).toEqual(['redis'])
    expect(filterIntegrations(items, { category: 'data', q: 'stripe' })).toEqual([])
  })
  it('returns everything with no filters, and handles missing data', () => {
    expect(filterIntegrations(items)).toHaveLength(4)
    expect(filterIntegrations(undefined)).toEqual([])
  })
})

describe('groupByCategory / categoryOptions', () => {
  it('orders groups from payments down to monitoring, not alphabetically', () => {
    expect(groupByCategory(items).map(g => g.category)).toEqual(['payments', 'data', 'hosting', 'monitoring'])
  })
  it('lists filter options with counts', () => {
    expect(categoryOptions(items).map(o => o.label)).toEqual([
      'All (4)',
      'Payments (1)',
      'Data and storage (1)',
      'Hosting and delivery (1)',
      'Monitoring and errors (1)'
    ])
  })
})

describe('summarize / statusMeta / appLabel', () => {
  it('counts tools that need attention', () => {
    expect(summarize(items)).toEqual({ total: 4, configured: 1, needsAttention: 2, notTracked: 1 })
  })
  it('uses plain-language statuses', () => {
    expect(statusMeta('configured').label).toBe('Set up on server')
    expect(statusMeta('partial').tone).toBe('warning')
    expect(statusMeta('anything-else').label).toBe('Managed outside the API')
  })
  it('names the apps', () => {
    expect(appLabel('web')).toBe('Website')
    expect(appLabel('mobile')).toBe('Mobile app')
  })
})

describe('cardLinks', () => {
  it('puts the dashboard first and never repeats a URL', () => {
    const links = cardLinks({
      dashboardUrl: 'https://a.example/app',
      loginUrl: 'https://a.example/app',
      docsUrl: 'https://a.example/docs',
      links: [{ label: 'Webhooks', url: 'https://a.example/hooks' }]
    })
    expect(links.map(l => l.label)).toEqual(['Open dashboard', 'Webhooks', 'Docs'])
    expect(links[0].primary).toBe(true)
  })
  it('handles a self-hosted tool with no dashboard', () => {
    expect(cardLinks({ dashboardUrl: null, loginUrl: null, docsUrl: 'https://redis.io/docs/' }).map(l => l.label)).toEqual(['Docs'])
  })
})
