// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import MobileNotice from './MobileNotice'

function mockViewport(matches) {
  window.matchMedia = query => ({
    matches,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {}
  })
}

beforeEach(() => window.sessionStorage.clear())
afterEach(cleanup)

describe('MobileNotice', () => {
  it('tells phone users the web version is better', () => {
    mockViewport(true)
    render(<MobileNotice />)
    expect(screen.getByRole('status').textContent).toMatch(/web version/i)
  })

  it('stays hidden on a wide screen', () => {
    mockViewport(false)
    render(<MobileNotice />)
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('can be dismissed and stays dismissed for the session', () => {
    mockViewport(true)
    const { unmount } = render(<MobileNotice />)
    fireEvent.click(screen.getByRole('button', { name: /dismiss/i }))
    expect(screen.queryByRole('status')).toBeNull()
    unmount()
    render(<MobileNotice />)
    expect(screen.queryByRole('status')).toBeNull()
  })
})
