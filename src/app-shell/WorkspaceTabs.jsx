import { useContext } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Icon from 'src/@core/components/icon'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { findWorkspaceForPath } from 'src/navigation/workspaces'
import { cn } from 'src/lib/cn'
import { cleanPath } from 'src/app-shell/navActive'

/** Tab strip for pages that belong to a multi-screen workspace. Real links: middle-click, prefetch and a11y work. */
export default function WorkspaceTabs() {
  const router = useRouter()
  const ability = useContext(AbilityContext)
  const path = cleanPath(router.pathname)
  const workspace = findWorkspaceForPath(path)
  if (!workspace) return null

  const visibleTabs = workspace.tabs.filter(t => !ability || typeof ability.can !== 'function' || ability.can('read', t.subject))
  if (visibleTabs.length <= 1) return null

  return (
    <nav aria-label={`${workspace.title} sections`} className='mb-4 flex gap-1 overflow-x-auto border-b border-border'>
      {visibleTabs.map(t => {
        const active = t.path === path
        return (
          <Link
            key={t.path}
            href={t.path}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'inline-flex min-h-11 shrink-0 items-center gap-1.5 border-b-2 px-3 text-sm transition-colors',
              active ? 'border-accent font-semibold text-foreground' : 'border-transparent text-muted hover:text-foreground'
            )}
          >
            {t.icon ? <Icon icon={t.icon} fontSize={16} /> : null}
            {t.label}
          </Link>
        )
      })}
    </nav>
  )
}
