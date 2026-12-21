import { useContext } from 'react'
import { useRouter } from 'next/router'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from 'src/components/ui/dropdown-menu'
import { useAuth } from 'src/hooks/useAuth'

function initials(name, email) {
  const src = String(name || email || 'AD').trim()
  const parts = src.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  return src.slice(0, 2).toUpperCase()
}

export default function UserMenu() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const ability = useContext(AbilityContext)
  const name = user?.fullname || user?.name || 'Administrator'
  const role = user?.extraInfo?.admin_role || user?.account_type || 'Admin'
  const email = user?.email || ''
  const canRoles = ability?.can?.('read', 'admin-nav-admin-settings')
  const go = href => () => void router.push(href)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label='Account menu' className='flex items-center gap-2 rounded-full border border-border bg-hover py-1 pl-1 pr-2'>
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
        <DropdownMenuItem onSelect={go('/apps/settings?section=security')}>Account & security</DropdownMenuItem>
        <DropdownMenuItem onSelect={go('/apps/settings?section=devices')}>Trusted devices</DropdownMenuItem>
        <DropdownMenuItem onSelect={go('/apps/settings?section=appearance')}>Appearance</DropdownMenuItem>
        {canRoles ? <DropdownMenuItem onSelect={go('/apps/admin-roles')}>Admin roles</DropdownMenuItem> : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem className='text-danger-fg' onSelect={() => logout()}>
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
