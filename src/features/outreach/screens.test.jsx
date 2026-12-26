// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from 'src/test/renderWithProviders'

vi.mock('src/layouts/components/AdminPageShell', () => ({ default: ({ children }) => <div>{children}</div> }))
vi.mock('next/router', () => ({ useRouter: () => ({ push: vi.fn(), query: {}, isReady: true }) }))

const adminFetch = vi.fn()
vi.mock('src/services/http', () => ({ adminFetch: (...args) => adminFetch(...args) }))

import ProspectsScreen from './modules/prospects/ProspectsScreen'
import RulesScreen from './modules/rules/RulesScreen'
import TeamScreen from './modules/team/TeamScreen'

const config = { gates: {}, limits: { window: [8, 11] }, models: {}, emailDriver: 'dry-run' }
let role
let answers
let calls

const reply = (status, body) => ({ ok: status < 400, status, json: async () => body })

beforeEach(() => {
  role = 'admin'
  calls = []
  answers = {
    'GET /me': () => reply(200, { id: '1', name: 'Sam', email: 'sam@example.com', role }),
    'GET /users': () => reply(200, [{ _id: 'u1', name: 'Alex', email: 'alex@example.com', role: 'viewer', active: true, lastLoginAt: null }]),
    'GET /config': () => reply(200, config),
    'GET /suppressions': () => reply(200, []),
    'GET /scheduler/status': () => reply(200, { enabled: false }),
    'GET /outlets': () => reply(200, []),
    'GET /agents': () => reply(200, {}),
    'POST /users': () => reply(200, {}),
    'POST /outlets/import-seed': () => reply(200, { total: 40, created: 40, updated: 0 })
  }
  adminFetch.mockReset()
  adminFetch.mockImplementation(async (url, { method, body }) => {
    const key = `${method} ${url.replace('/outreach', '')}`
    calls.push({ key, body: body && JSON.parse(body) })
    return (answers[key] || (() => reply(200, {})))()
  })
})
afterEach(cleanup)

const sent = key => calls.filter(c => c.key === key)

describe('outreach sign-in gate', () => {
  it('asks the server who this admin is, with no sign-in of its own', async () => {
    renderWithProviders(<TeamScreen />)
    expect(await screen.findByText('alex@example.com')).toBeTruthy()
    expect(sent('GET /me')).toHaveLength(1)
    expect(calls.some(c => c.key.includes('/auth/'))).toBe(false)
  })

  it('shows why when this admin is switched off, and can be retried', async () => {
    answers['GET /me'] = () => reply(403, { error: 'Your outreach access is switched off.' })
    renderWithProviders(<TeamScreen />)
    expect(await screen.findByText('Your outreach access is switched off.')).toBeTruthy()
    expect(screen.queryByPlaceholderText('Password')).toBeNull()
    answers['GET /me'] = () => reply(200, { role: 'admin' })
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('alex@example.com')).toBeTruthy()
  })
})

describe('screens that depend on the outreach role', () => {
  it('lets an outreach admin pre-set a role by email, with no password', async () => {
    renderWithProviders(<TeamScreen />)
    expect(await screen.findByText('Not yet')).toBeTruthy()
    expect(document.querySelector('input[type="password"]')).toBeNull()
    fireEvent.change(screen.getByPlaceholderText('Name'), { target: { value: 'Jo' } })
    fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'jo@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Set role' }))
    await waitFor(() => expect(sent('POST /users')[0]?.body).toEqual({ name: 'Jo', email: 'jo@example.com', role: 'marketer' }))
  })

  it('tells anyone else that only admins manage people', async () => {
    role = 'approver'
    renderWithProviders(<TeamScreen />)
    expect(await screen.findByText('Only admins manage people')).toBeTruthy()
  })

  it('offers an approver "Run a pass now" on Rules, and points to Settings', async () => {
    role = 'approver'
    renderWithProviders(<RulesScreen />)
    expect(await screen.findByRole('button', { name: 'Run a pass now' })).toBeTruthy()
    expect((await screen.findAllByRole('link', { name: 'Settings tab' }))[0].getAttribute('href')).toBe('/apps/outreach/settings')
  })
})

describe('starter list on Prospects', () => {
  it('loads it for a marketer, and can be pressed again', async () => {
    role = 'marketer'
    renderWithProviders(<ProspectsScreen />)
    const button = await screen.findByRole('button', { name: 'Load starter list' })
    fireEvent.click(button)
    await waitFor(() => expect(sent('POST /outlets/import-seed')).toHaveLength(1))
    await waitFor(() => expect(button.disabled).toBe(false))
    fireEvent.click(button)
    await waitFor(() => expect(sent('POST /outlets/import-seed')).toHaveLength(2))
  })

  it('is not offered to a viewer', async () => {
    role = 'viewer'
    renderWithProviders(<ProspectsScreen />)
    expect(await screen.findByRole('button', { name: 'Export CSV' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Load starter list' })).toBeNull()
  })
})
