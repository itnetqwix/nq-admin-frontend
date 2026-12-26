// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'

const adminFetch = vi.fn()
vi.mock('src/services/http', () => ({ adminFetch: (...args) => adminFetch(...args) }))

import { errorText, outreachDownload, outreachFetch } from './client'

const json = (status, body) => ({ ok: status < 400, status, json: async () => body })

// Braces matter: a function returned from beforeEach would be run again as teardown.
beforeEach(() => {
  adminFetch.mockReset()
})

describe('outreach client', () => {
  it('goes through the admin request helper, under /outreach with no /api segment', async () => {
    adminFetch.mockResolvedValue(json(200, [{ name: 'Golf Weekly' }]))
    await expect(outreachFetch('GET', '/outlets?q=a')).resolves.toEqual([{ name: 'Golf Weekly' }])
    expect(adminFetch).toHaveBeenCalledWith('/outreach/outlets?q=a', { method: 'GET', body: undefined })
  })

  it('sends the payload as JSON', async () => {
    adminFetch.mockResolvedValue(json(200, {}))
    await outreachFetch('PATCH', '/settings', { SENDER_NAME: 'NQ' })
    expect(adminFetch).toHaveBeenCalledWith('/outreach/settings', { method: 'PATCH', body: '{"SENDER_NAME":"NQ"}' })
  })

  it("reports the server's message and reasons", async () => {
    adminFetch.mockResolvedValue(json(409, { error: 'Cannot send.', reasons: ['Gate closed'] }))
    const e = await outreachFetch('POST', '/drafts/1/queue').catch(x => x)
    expect(e).toMatchObject({ status: 409, message: 'Cannot send.' })
    expect(errorText(e)).toBe('Cannot send.\n- Gate closed')
  })

  it('says so when the server cannot be reached', async () => {
    adminFetch.mockImplementation(async () => {
      throw new TypeError('Failed to fetch')
    })
    await expect(outreachFetch('GET', '/me')).rejects.toMatchObject({ status: 0, message: 'Could not reach the server. Check your connection and try again.' })
  })

  it('downloads files through the same route, and passes on a refusal', async () => {
    adminFetch.mockResolvedValue(json(403, { error: 'Not allowed.' }))
    await expect(outreachDownload('/export/prospects.csv', 'p.csv')).rejects.toMatchObject({ status: 403, message: 'Not allowed.' })
    expect(adminFetch).toHaveBeenCalledWith('/outreach/export/prospects.csv', { method: 'GET', body: undefined })
  })
})
