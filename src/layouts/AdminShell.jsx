import { useContext, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { Menu, Search } from 'lucide-react'
import Icon from 'src/@core/components/icon'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import navigation from 'src/navigation/navItems'
import WorkspaceNavBar from 'src/layouts/components/WorkspaceNavBar'
import EntityDrawerProvider from 'src/features/entity-drawers/EntityDrawerProvider'
import AdminCommandPalette from 'src/layouts/components/AdminCommandPalette'
import AdminEnvBanner from 'src/layouts/components/AdminEnvBanner'
import AlertBell from 'src/components/admin/AlertBell'
import { GridBg } from 'src/components/ui/grid-bg'
import { Sheet, SheetContent } from 'src/components/ui/sheet'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from 'src/components/ui/dropdown-menu'
import { useAuth } from 'src/hooks/useAuth'
import { useAdminRealtime } from 'src/context/AdminRealtimeContext'
import { findWorkspaceForPath } from 'src/navigation/workspaces'
import { eyebrowForPath } from 'src/styles/opsPageEyebrows'
import { useSettings } from 'src/@core/hooks/useSettings'

function allowed(ability, item) {
  if (!item?.action || !item?.subject) return true
  if (!ability || typeof ability.can !== 'function') return true
  return ability.can(item.action, item.subject)
}

function isActive(pathname, item) {
  const clean = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
  if (item.path === clean) return true
  return Array.isArray(item.matchPaths) && item.matchPaths.includes(clean)
}

function NavList({ groups, pathname, onNavigate }) {
  return (
    <nav className='flex flex-col gap-4 px-3 py-3'>
      {groups.map(group => (
        <div key={group.title}>
          <div className='px-2 pb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted'>{group.title}</div>
          <div className='flex flex-col gap-0.5'>
            {group.children.map(item => {
              const active = isActive(pathname, item)
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={onNavigate}
                  className={`flex items-center gap-2 rounded-md px-2 py-2 text-sm ${
                    active ? 'bg-white/10 text-foreground' : 'text-body hover:bg-white/5 hover:text-foreground'
                  }`}
                >
                  {item.icon ? <Icon icon={item.icon} fontSize={16} /> : null}
                  <span className='truncate'>{item.title}</span>
                </Link>
              )
            })}
          </div>
        </div>
      ))}
    </nav>
  )
}

function initials(name, email) {
  const src = String(name || email || 'AD').trim()
  const parts = src.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  return src.slice(0, 2).toUpperCase()
}

function UserMenu() {
  const { user, logout } = useAuth()
  const ability = useContext(AbilityContext)
  const name = user?.fullname || user?.name || 'Administrator'
  const role = user?.extraInfo?.admin_role || user?.account_type || 'Admin'
  const email = user?.email || ''
  const canRoles = ability?.can?.('read', 'admin-nav-admin-settings')

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className='flex items-center gap-2 rounded-full border border-border bg-white/5 px-1 py-1 pr-2'>
        <span className='flex h-8 w-8 items-center justify-center rounded-full bg-accent/20 text-xs font-semibold text-accent'>
          {initials(name, email)}
        </span>
        <span className='hidden max-w-[120px] truncate text-xs text-foreground sm:inline'>{name}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-64'>
        <div className='px-2 py-2'>
          <div className='truncate text-sm font-semibold'>{name}</div>
          {email ? <div className='truncate text-xs text-muted'>{email}</div> : null}
          <div className='mt-1 inline-flex rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold text-accent'>{role}</div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => (window.location.href = '/apps/settings?section=security')}>Account & security</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => (window.location.href = '/apps/settings?section=devices')}>Trusted devices</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => (window.location.href = '/apps/settings?section=appearance')}>Appearance</DropdownMenuItem>
        {canRoles ? <DropdownMenuItem onSelect={() => (window.location.href = '/apps/admin-roles')}>Admin roles</DropdownMenuItem> : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem className='text-red-300' onSelect={() => logout()}>
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default function AdminShell({ children }) {
  const router = useRouter()
  const ability = useContext(AbilityContext)
  const { settings, saveSettings } = useSettings()
  const { socketConnected } = useAdminRealtime()
  const [open, setOpen] = useState(false)
  const [palette, setPalette] = useState(false)
  const pathname = router.pathname || ''
  const clean = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
  const ws = findWorkspaceForPath(clean)
  const tab = ws?.tabs?.find(t => t.path === clean)
  const crumb = ws ? (tab ? `${ws.title} / ${tab.label}` : ws.title) : eyebrowForPath(clean) || 'Command Center'

  const groups = navigation(ability)
    .map(group => ({ ...group, children: (group.children || []).filter(item => allowed(ability, item)) }))
    .filter(group => group.children.length)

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

  const brand = (
    <div className='relative overflow-hidden border-b border-border px-4 py-4'>
      <GridBg />
      <div className='relative text-sm font-semibold tracking-tight'>NetQwix</div>
      <div className='relative font-mono text-[10px] uppercase tracking-[0.16em] text-muted'>Admin</div>
    </div>
  )

  return (
    <EntityDrawerProvider>
      <div className='flex min-h-screen bg-background text-foreground'>
        <aside className='sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-r border-border bg-[#0E131F] lg:flex'>
          {brand}
          <NavList groups={groups} pathname={pathname} />
        </aside>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent>
            {brand}
            <NavList groups={groups} pathname={pathname} onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
        <div className='flex min-w-0 flex-1 flex-col'>
          <header className='sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-[#0E131F]/90 px-3 backdrop-blur'>
            <button type='button' className='rounded-md border border-border p-2 lg:hidden' aria-label='Open navigation' onClick={() => setOpen(true)}>
              <Menu size={18} />
            </button>
            <button
              type='button'
              onClick={() => setPalette(true)}
              className='flex h-9 items-center gap-2 rounded-md border border-border px-3 text-sm text-muted'
            >
              <Search size={14} />
              <span className='hidden sm:inline'>Search</span>
              <span className='hidden rounded border border-border px-1 text-[10px] md:inline'>⌘K</span>
            </button>
            <div className='hidden min-w-0 truncate text-sm text-body md:block'>{crumb}</div>
            <div className='ml-auto flex items-center gap-2'>
              <span className={`hidden rounded-full px-2 py-0.5 text-[10px] font-semibold sm:inline ${socketConnected ? 'bg-live/15 text-live' : 'bg-white/5 text-muted'}`}>
                {socketConnected ? 'Live' : 'Polling'}
              </span>
              <AdminEnvBanner />
              <AlertBell />
              <button
                type='button'
                className='hidden rounded-md border border-border px-2 py-1 text-xs text-muted sm:inline'
                onClick={() => saveSettings({ ...settings, mode: settings.mode === 'dark' ? 'light' : 'dark' })}
              >
                {settings.mode === 'dark' ? 'Light' : 'Dark'}
              </button>
              <UserMenu />
            </div>
          </header>
          <main className='min-w-0 flex-1 px-3 py-4 sm:px-5'>
            <WorkspaceNavBar />
            {children}
          </main>
        </div>
      </div>
      <AdminCommandPalette open={palette} onClose={() => setPalette(false)} />
    </EntityDrawerProvider>
  )
}
