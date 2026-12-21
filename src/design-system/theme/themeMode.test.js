import { describe, expect, it } from 'vitest'
import { THEME_STORAGE_KEY, normalizePreference, readStoredPreference, resolveTheme, themeBootScript } from './themeMode'

const store = data => ({ getItem: k => (k in data ? data[k] : null) })

describe('themeMode', () => {
  it('normalizes known and legacy values', () => {
    expect(normalizePreference('dark')).toBe('dark')
    expect(normalizePreference('semi-dark')).toBe('light')
    expect(normalizePreference('bogus')).toBeNull()
  })

  it('resolves system through the OS preference', () => {
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('system', false)).toBe('light')
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
  })

  it('prefers the new key, then the legacy settings.mode, then system', () => {
    expect(readStoredPreference(store({ [THEME_STORAGE_KEY]: 'light', settings: '{"mode":"dark"}' }))).toBe('light')
    expect(readStoredPreference(store({ settings: '{"mode":"dark"}' }))).toBe('dark')
    expect(readStoredPreference(store({ settings: '{"mode":"semi-dark"}' }))).toBe('light')
    expect(readStoredPreference(store({}))).toBe('system')
    expect(readStoredPreference(store({ settings: 'not json' }))).toBe('system')
  })

  it('boot script is plain JS that parses and names the storage key', () => {
    expect(() => new Function(themeBootScript)).not.toThrow()
    expect(themeBootScript).toContain(THEME_STORAGE_KEY)
  })
})
