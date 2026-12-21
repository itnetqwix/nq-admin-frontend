import { Menu, Search } from 'lucide-react'
import AdminEnvBanner from 'src/app-shell/AdminEnvBanner'
import AlertBell from 'src/components/admin/AlertBell'
import ThemeToggle from 'src/app-shell/ThemeToggle'
import UserMenu from 'src/app-shell/UserMenu'
import { cn } from 'src/lib/cn'

export default function Topbar({ crumb, socketConnected, onOpenNav, onOpenSearch }) {
  return (
    <header className='sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-topbar px-3 backdrop-blur'>
      <button
        type='button'
        className='flex h-9 w-9 items-center justify-center rounded-md border border-border text-foreground hover:bg-hover lg:hidden'
        aria-label='Open navigation'
        onClick={onOpenNav}
      >
        <Menu size={18} />
      </button>
      <button
        type='button'
        onClick={onOpenSearch}
        aria-label='Search (Command K)'
        className='flex h-9 items-center gap-2 rounded-md border border-border px-3 text-sm text-muted hover:bg-hover hover:text-foreground'
      >
        <Search size={14} />
        <span className='hidden sm:inline'>Search</span>
        <kbd className='hidden rounded border border-border px-1 text-[10px] md:inline'>⌘K</kbd>
      </button>
      <div className='hidden min-w-0 truncate text-sm text-body md:block' aria-live='polite'>
        {crumb}
      </div>
      <div className='ml-auto flex items-center gap-2'>
        <span
          className={cn(
            'hidden rounded-full px-2 py-0.5 text-[10px] font-semibold sm:inline',
            socketConnected ? 'bg-live/15 text-live' : 'bg-hover text-muted'
          )}
        >
          {socketConnected ? 'Live' : 'Polling'}
        </span>
        <AdminEnvBanner />
        <AlertBell />
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  )
}
