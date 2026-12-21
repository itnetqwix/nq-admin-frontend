import { useContext, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/router'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import navigation from 'src/navigation/navItems'
import EntityDrawerProvider from 'src/features/entity-drawers/EntityDrawerProvider'
import AdminCommandPalette from 'src/app-shell/AdminCommandPalette'
import Sidebar, { NavList, SidebarBrand } from 'src/app-shell/Sidebar'
import Topbar from 'src/app-shell/Topbar'
import MobileNotice from 'src/app-shell/MobileNotice'
import AppErrorBoundary from 'src/components/admin/AppErrorBoundary'
import WorkspaceTabs from 'src/app-shell/WorkspaceTabs'
import { cleanPath, findActiveEntry } from 'src/app-shell/navActive'
import { Sheet, SheetContent } from 'src/components/ui/sheet'
import { useAdminRealtime } from 'src/context/AdminRealtimeContext'
import { findWorkspaceForPath } from 'src/navigation/workspaces'
import { eyebrowForPath } from 'src/styles/opsPageEyebrows'
import { useSettings } from 'src/@core/hooks/useSettings'

function allowed(ability, item) {
  if (!item?.action || !item?.subject) return true
  if (!ability || typeof ability.can !== 'function') return true
  return ability.can(item.action, item.subject)
}

export default function AppShell({ children }) {
  const router = useRouter()
  const ability = useContext(AbilityContext)
  const { settings, saveSettings } = useSettings()
  const { socketConnected } = useAdminRealtime()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [palette, setPalette] = useState(false)
  const pathname = cleanPath(router.pathname || '')
  const ws = findWorkspaceForPath(pathname)
  const tab = ws?.tabs?.find(t => t.path === pathname)


  const groups = useMemo(
    () =>
      navigation(ability)
        .map(group => ({ ...group, children: (group.children || []).filter(item => allowed(ability, item)) }))
        .filter(group => group.children.length),
    [ability]
  )

  const crumbs = useMemo(() => {
    const entry = findActiveEntry(groups, pathname)
    const out = []
    if (entry) {
      if (groups.length > 1 && entry.group.title !== entry.item.title) out.push({ label: entry.group.title })
      out.push({ label: entry.item.title, href: tab ? entry.item.path : undefined })
    } else {
      out.push({ label: eyebrowForPath(pathname) || 'Admin' })
    }
    if (tab && tab.label !== entry?.item.title) out.push({ label: tab.label })
    return out
  }, [groups, pathname, tab])

  useEffect(() => {
    const last = crumbs[crumbs.length - 1]?.label
    document.title = last ? `${last} · NetQwix Admin` : 'NetQwix Admin'
  }, [crumbs])

  // The mobile drawer closes on any navigation, however it was triggered.
  useEffect(() => {
    const close = () => setDrawerOpen(false)
    router.events.on('routeChangeStart', close)
    return () => router.events.off('routeChangeStart', close)
  }, [router.events])

  useEffect(() => {
    const onKey = e => {
      if ((e.metaKey || e.ctrlKey) && String(e.key).toLowerCase() === 'k') {
        e.preventDefault()
        setPalette(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <EntityDrawerProvider>
      <div className='flex min-h-screen bg-background text-foreground'>
        <Sidebar
          groups={groups}
          pathname={pathname}
          collapsed={Boolean(settings.navCollapsed)}
          onToggleCollapsed={() => saveSettings({ ...settings, navCollapsed: !settings.navCollapsed })}
        />
        <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
          <SheetContent className='overflow-y-auto'>
            <SidebarBrand />
            <NavList groups={groups} pathname={pathname} onNavigate={() => setDrawerOpen(false)} />
          </SheetContent>
        </Sheet>
        <div className='flex min-w-0 flex-1 flex-col'>
          <Topbar
            crumbs={crumbs}
            socketConnected={socketConnected}
            onOpenNav={() => setDrawerOpen(true)}
            onOpenSearch={() => setPalette(true)}
          />
          <main className='min-w-0 flex-1 px-3 py-4 sm:px-5'>
            <MobileNotice />
            <WorkspaceTabs />
            {/* A crash inside a page keeps the sidebar and top bar, so you can navigate away. */}
            <AppErrorBoundary>{children}</AppErrorBoundary>
          </main>
        </div>
      </div>
      <AdminCommandPalette open={palette} onClose={() => setPalette(false)} />
    </EntityDrawerProvider>
  )
}
