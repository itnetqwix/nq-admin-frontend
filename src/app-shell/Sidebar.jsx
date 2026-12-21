import { useEffect } from 'react'
import Link from 'next/link'
import { ChevronDown, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import Icon from 'src/@core/components/icon'
import { GridBg } from 'src/components/ui/grid-bg'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from 'src/components/ui/tooltip'
import { cn } from 'src/lib/cn'
import { findActiveEntry } from 'src/app-shell/navActive'
import { useCollapsedGroups } from 'src/app-shell/useNavState'

export function SidebarBrand({ rail }) {
  return (
    <div className={cn('relative overflow-hidden border-b border-sidebar-border', rail ? 'px-0 py-4 text-center' : 'px-4 py-4')}>
      <GridBg />
      {rail ? (
        <div className='relative text-sm font-bold tracking-tight text-sidebar-fg-strong'>NQ</div>
      ) : (
        <>
          <div className='relative text-sm font-semibold tracking-tight text-sidebar-fg-strong'>NetQwix</div>
          <div className='relative font-mono text-[10px] uppercase tracking-[0.16em] text-sidebar-fg-muted'>Admin</div>
        </>
      )}
    </div>
  )
}

function NavLink({ item, active, rail, onNavigate }) {
  const link = (
    <Link
      href={item.path}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      aria-label={rail ? item.title : undefined}
      className={cn(
        'group relative flex items-center gap-2.5 rounded-md text-sm transition-colors',
        rail ? 'h-10 w-10 justify-center self-center' : 'px-2.5 py-2',
        active
          ? 'bg-sidebar-active font-medium text-sidebar-fg-strong'
          : 'text-sidebar-fg hover:bg-sidebar-hover hover:text-sidebar-fg-strong'
      )}
    >
      {active && !rail ? <span className='absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-accent' aria-hidden /> : null}
      {item.icon ? <Icon icon={item.icon} fontSize={18} /> : null}
      {rail ? null : <span className='truncate'>{item.title}</span>}
      {item.badge ? (
        <span className={cn('rounded-full bg-accent px-1.5 text-[10px] font-semibold text-on-accent', rail ? 'absolute right-0 top-0' : 'ml-auto')}>
          {item.badge}
        </span>
      ) : null}
    </Link>
  )
  if (!rail) return link
  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side='right'>{item.title}</TooltipContent>
    </Tooltip>
  )
}

/**
 * Navigation list shared by the desktop sidebar and the mobile drawer.
 * `rail` shows icons only (desktop collapsed); the drawer is never a rail.
 */
export function NavList({ groups, pathname, rail = false, onNavigate }) {
  const { collapsed, toggle, expand } = useCollapsedGroups()
  const active = findActiveEntry(groups, pathname)

  // Arriving on a page inside a folded group opens that group so the active item is never hidden.
  useEffect(() => {
    if (active?.group?.title) expand(active.group.title)
  }, [active?.group?.title, expand])

  return (
    <TooltipProvider>
      <nav aria-label='Primary' className={cn('flex flex-col py-3', rail ? 'gap-3 px-2' : 'gap-3 px-3')}>
        {groups.map(group => {
          const folded = !rail && collapsed.includes(group.title) && active?.group !== group
          const panelId = `nav-group-${group.title.replace(/\W+/g, '-').toLowerCase()}`
          return (
            <div key={group.title} className={cn(rail && 'border-t border-sidebar-border pt-3 first:border-t-0 first:pt-0')}>
              {rail ? null : (
                <button
                  type='button'
                  onClick={() => toggle(group.title)}
                  aria-expanded={!folded}
                  aria-controls={panelId}
                  className='flex w-full items-center justify-between rounded px-2 pb-1 pt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-sidebar-fg-muted hover:text-sidebar-fg-strong'
                >
                  {group.title}
                  <ChevronDown size={12} className={cn('transition-transform', folded && '-rotate-90')} />
                </button>
              )}
              <div id={panelId} hidden={folded} className={cn('flex flex-col gap-0.5', rail && 'items-center')}>
                {group.children.map(item => (
                  <NavLink key={item.path} item={item} active={active?.item === item} rail={rail} onNavigate={onNavigate} />
                ))}
              </div>
            </div>
          )
        })}
      </nav>
    </TooltipProvider>
  )
}

export default function Sidebar({ groups, pathname, collapsed, onToggleCollapsed }) {
  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-screen shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-fg transition-[width] duration-200 lg:flex',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <SidebarBrand rail={collapsed} />
      <div className='min-h-0 flex-1 overflow-y-auto'>
        <NavList groups={groups} pathname={pathname} rail={collapsed} />
      </div>
      <div className={cn('border-t border-sidebar-border p-2', collapsed && 'flex justify-center')}>
        <button
          type='button'
          onClick={onToggleCollapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-pressed={collapsed}
          className='flex h-9 items-center gap-2 rounded-md px-2.5 text-xs text-sidebar-fg-muted hover:bg-sidebar-hover hover:text-sidebar-fg-strong'
        >
          {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          {collapsed ? null : 'Collapse'}
        </button>
      </div>
    </aside>
  )
}
