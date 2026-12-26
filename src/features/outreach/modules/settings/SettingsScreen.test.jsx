// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from 'src/test/renderWithProviders'
import { FIELDS } from './fields'
import SettingsScreen from './SettingsScreen'

vi.mock('src/layouts/components/AdminPageShell', () => ({ default: ({ children }) => <div>{children}</div> }))

const adminFetch = vi.fn()
vi.mock('src/services/http', () => ({ adminFetch: (...args) => adminFetch(...args) }))

const reply = (status, body) => ({ ok: status < 400, status, json: async () => body })
let role
let state
let patches
let refusal

beforeEach(() => {
  role = 'admin'
  patches = []
  refusal = null
  state = {
    values: { EMAIL_DRIVER: 'dry-run', SENDER_NAME: 'NetQwix', SEND_WEEKDAYS: '2,3,4', SCHEDULER_ENABLED: false, MAX_NEW_PITCHES_PER_DAY: 5 },
    changed: ['SENDER_NAME'],
    server: { anthropic: true, gmail: false, meta: false }
  }
  adminFetch.mockReset()
  adminFetch.mockImplementation(async (url, { method, body }) => {
    if (url === '/outreach/me') return reply(200, { role })
    if (method === 'GET') return reply(200, state)
    const patch = JSON.parse(body)
    patches.push(patch)
    if (refusal) return refusal
    state = { ...state, values: { ...state.values, ...patch } }
    return reply(200, state)
  })
})
afterEach(cleanup)

const open = async () => {
  renderWithProviders(<SettingsScreen />)
  return screen.findByLabelText('Sender name')
}
const save = () => screen.getByRole('button', { name: 'Save changes' })
const change = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })

describe('outreach Settings', () => {
  it('offers every setting in the contract', () => {
    expect(FIELDS.map(f => f.key).sort()).toEqual(
      [
        'EMAIL_DRIVER', 'SENDER_NAME', 'SENDER_ADDRESS', 'PHYSICAL_ADDRESS', 'UNSUBSCRIBE_MAILTO', 'MAX_NEW_PITCHES_PER_DAY',
        'COOLDOWN_DAYS_PER_OUTLET', 'MAX_TOUCHES_PER_OUTLET', 'SEND_HOUR_START', 'SEND_HOUR_END', 'SEND_WEEKDAYS', 'SCHEDULER_ENABLED',
        'GATE_QUOTES_APPROVED', 'GATE_SAFETY_WORDING_APPROVED', 'GATE_REFUND_WORDING_APPROVED',
        'AI_MODEL_DRAFT', 'AI_MODEL_CLASSIFY', 'AI_EFFORT_DRAFT', 'AI_EFFORT_CLASSIFY', 'AI_REFUSAL_FALLBACK',
        'AGENTS_ENABLED', 'AGENT_WEB_RESEARCH', 'AGENT_BRIEF_DAILY', 'AGENT_PROMPT_CACHE', 'AGENT_MODEL', 'AGENT_WEB_MAX_USES',
        'AGENT_MAX_STEPS', 'AGENT_MAX_RUN_TOKENS', 'AGENT_MAX_RUNS_PER_DAY', 'AGENT_MAX_DRAFTS_PER_RUN', 'AGENT_MAX_PROPOSALS_PER_RUN',
        'NEW_MEMBER_ROLE', 'META_GRAPH_VERSION', 'META_IG_USER_ID', 'META_PAGE_ID'
      ].sort()
    )
  })

  it('shows current values and which secrets the server has', async () => {
    expect((await open()).value).toBe('NetQwix')
    expect(screen.getByLabelText('Email mode').value).toBe('dry-run')
    expect(screen.getByText('set on the server')).toBeTruthy()
    expect(screen.getAllByText('not set')).toHaveLength(2)
    expect(save().disabled).toBe(true)
  })

  it('sends only what changed, without asking when nothing risky', async () => {
    await open()
    change('Sender name', 'NQ Partnerships')
    change('New pitches per day, at most', '8')
    fireEvent.click(screen.getByLabelText('Fri'))
    fireEvent.click(save())
    await waitFor(() => expect(patches).toEqual([{ SENDER_NAME: 'NQ Partnerships', MAX_NEW_PITCHES_PER_DAY: 8, SEND_WEEKDAYS: '2,3,4,5' }]))
    await waitFor(() => expect(save().disabled).toBe(true))
    expect(screen.queryByRole('button', { name: 'Yes, save' })).toBeNull()
  })

  it('sends null to reset a setting to the server default', async () => {
    await open()
    fireEvent.click(screen.getByRole('button', { name: 'Reset to default: Sender name' }))
    fireEvent.click(save())
    await waitFor(() => expect(patches).toEqual([{ SENDER_NAME: null }]))
  })

  it('asks before turning on real email, and sends nothing if cancelled', async () => {
    await open()
    change('Email mode', 'gmail')
    fireEvent.click(save())
    expect(await screen.findByText('Real email will be sent to outlets.')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Yes, save' })).toBeNull())
    expect(patches).toEqual([])
  })

  it('saves a risky change once confirmed', async () => {
    await open()
    fireEvent.click(screen.getByLabelText('Founder quotes approved by Phil'))
    fireEvent.click(save())
    fireEvent.click(await screen.findByRole('button', { name: 'Yes, save' }))
    await waitFor(() => expect(patches).toEqual([{ GATE_QUOTES_APPROVED: true }]))
  })

  it("keeps the edit and shows the server's reason when a save is refused", async () => {
    refusal = reply(422, { error: 'Send hours must end after they start.' })
    await open()
    change('Sender name', 'Other')
    fireEvent.click(save())
    expect(await screen.findByText('Send hours must end after they start.')).toBeTruthy()
    expect(screen.getByLabelText('Sender name').value).toBe('Other')
  })

  it('is read-only for anyone but an outreach admin', async () => {
    role = 'approver'
    const input = await open()
    expect(input.closest('fieldset').disabled).toBe(true)
    expect(screen.queryByRole('button', { name: 'Save changes' })).toBeNull()
    expect(screen.queryByRole('button', { name: /Reset to default/ })).toBeNull()
  })
})
