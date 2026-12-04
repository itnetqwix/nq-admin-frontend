import { useContext } from 'react'
import { useRouter } from 'next/router'
import Icon from 'src/@core/components/icon'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { findWorkspaceForPath } from 'src/navigation/workspaces'

export default function WorkspaceNavBar() {
  const router = useRouter()
  const ability = useContext(AbilityContext)
  const pathname = router.pathname || ''
  const cleanPath = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
  const workspace = findWorkspaceForPath(cleanPath)
  if (!workspace) return null

  const visibleTabs = workspace.tabs.filter(
    t => !ability || typeof ability.can !== 'function' || ability.can('read', t.subject)
  )
  if (visibleTabs.length <= 1) return null

  return (
    <nav aria-label={`${workspace.title} sections`} className='mb-4 flex gap-1 overflow-x-auto border-b border-border'>
      {visibleTabs.map(t => {
        const active = t.path === cleanPath
        return (
          <button
            key={t.path}
            type='button'
            onClick={() => {
              if (t.path !== cleanPath) void router.push(t.path)
            }}
            className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 border-b-2 px-3 text-sm ${
              active ? 'border-foreground font-semibold text-foreground' : 'border-transparent text-muted'
            }`}
          >
            {t.icon ? <Icon icon={t.icon} fontSize={16} /> : null}
            {t.label}
          </button>
        )
      })}
    </nav>
  )
}
