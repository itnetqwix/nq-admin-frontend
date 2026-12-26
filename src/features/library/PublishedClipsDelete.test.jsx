// @vitest-environment jsdom
import { cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from 'src/test/renderWithProviders'

vi.mock('next/router', () => ({ useRouter: () => ({ query: {}, pathname: '/', isReady: true, push: vi.fn(), replace: vi.fn() }) }))
vi.mock('next/link', () => ({ default: ({ href, children }) => <a href={String(href)}>{children}</a> }))
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))
vi.mock('src/services/clipsAdminApi', () => ({
  confirmLibraryClip: vi.fn(),
  deleteLibraryClip: vi.fn(),
  getClipPlayUrl: vi.fn(async () => ({})),
  getClipTaxonomyAdmin: vi.fn(async () => ({ categories: [] })),
  getLibrarySubmissions: vi.fn(async () => ({ items: [] })),
  listLibraryClipsPaged: vi.fn(async () => ({ items: [{ _id: 'c1', title: 'Backhand drill' }], total: 1 })),
  presignLibraryClip: vi.fn(),
  updateLibraryClip: vi.fn()
}))

import { buildAbilityFor } from 'src/configs/acl'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import PublishedClipsPage from './PublishedClipsPage'

afterEach(cleanup)

const NEEDS_PERMISSION = 'Deleting clips needs the hard delete permission.'
const mount = async role => {
  renderWithProviders(
    <AbilityContext.Provider value={buildAbilityFor('Admin', { account_type: 'Admin', extraInfo: { admin_role: role } })}>
      <PublishedClipsPage />
    </AbilityContext.Provider>
  )
  return screen.findByRole('button', { name: 'Delete clip' })
}

describe('deleting a published library clip', () => {
  it('says it is permanent and cannot be undone', async () => {
    const button = await mount('Admin')
    expect(button.disabled).toBe(false)
    expect(screen.queryByText(NEEDS_PERMISSION)).toBeNull()
    fireEvent.click(button)
    expect(await screen.findByText('This permanently deletes the video clip and cannot be undone.')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Delete permanently' })).toBeTruthy()
  })

  it.each(['Operator', 'Manager'])('is disabled for %s, with the reason', async role => {
    const button = await mount(role)
    expect(button.disabled).toBe(true)
    expect(screen.getByText(NEEDS_PERMISSION)).toBeTruthy()
    expect(button.closest('[title]').getAttribute('title')).toBe(NEEDS_PERMISSION)
    fireEvent.click(button)
    expect(screen.queryByText('This permanently deletes the video clip and cannot be undone.')).toBeNull()
  })
})
