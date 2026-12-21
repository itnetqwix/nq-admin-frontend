import { useCallback, useEffect, useState } from 'react'

const GROUPS_KEY = 'nq-admin-nav-collapsed-groups'

/** Titles of sidebar groups the admin has folded; persisted per browser. */
export function useCollapsedGroups() {
  const [collapsed, setCollapsed] = useState([])

  useEffect(() => {
    try {
      const raw = JSON.parse(window.localStorage.getItem(GROUPS_KEY) || '[]')
      if (Array.isArray(raw)) setCollapsed(raw.filter(t => typeof t === 'string'))
    } catch {
      // ignore corrupt value
    }
  }, [])

  const toggle = useCallback(title => {
    setCollapsed(prev => {
      const next = prev.includes(title) ? prev.filter(t => t !== title) : [...prev, title]
      try {
        window.localStorage.setItem(GROUPS_KEY, JSON.stringify(next))
      } catch {
        // storage unavailable
      }
      return next
    })
  }, [])

  const expand = useCallback(title => {
    setCollapsed(prev => (prev.includes(title) ? prev.filter(t => t !== title) : prev))
  }, [])

  return { collapsed, toggle, expand }
}
