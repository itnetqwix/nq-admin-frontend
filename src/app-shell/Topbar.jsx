import Link from 'next/link'
import { TooltipProvider } from 'src/components/ui/tooltip'
import { ChevronRight, Menu, Search } from 'lucide-react'
import AdminEnvBanner from 'src/app-shell/AdminEnvBanner'
import AlertBell from 'src/components/admin/AlertBell'
import ThemeToggle from 'src/app-shell/ThemeToggle'
import UserMenu from 'src/app-shell/UserMenu'
import { cn } from 'src/lib/cn'

export default function Topbar({ crumbs = [], socketConnected, onOpenNav, onOpenSearch }) {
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
      <nav aria-label='Breadcrumb' className='hidden min-w-0 items-center gap-1.5 truncate text-sm md:flex'>
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1
          return (
            <span key={`${c.label}-${i}`} className='flex min-w-0 items-center gap-1.5'>
              {i > 0 ? <ChevronRight size={14} className='shrink-0 text-muted' aria-hidden /> : null}
              {c.href && !last ? (
                <Link href={c.href} className='truncate text-muted hover:text-foreground'>
                  {c.label}
                </Link>
              ) : (
                <span className={cn('truncate', last ? 'font-semibold text-foreground' : 'text-muted')} aria-current={last ? 'page' : undefined}>
                  {c.label}
                </span>
              )}
            </span>
          )
        })}
      </nav>
      <div className='ml-auto flex items-center gap-2'>
        <span
          title={socketConnected ? 'Realtime updates connected' : 'Realtime disconnected — refreshing every 30s'}
          className={cn(
            'hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold sm:inline-flex',
            socketConnected ? 'bg-live/15 text-live' : 'bg-warning-bg text-warning-fg'
          )}
        >
          <span className={cn('h-1.5 w-1.5 rounded-full bg-current', socketConnected && 'animate-pulse')} aria-hidden />
          {socketConnected ? 'Live' : 'Polling'}
        </span>
        <AdminEnvBanner />
        <TooltipProvider>
          <AlertBell />
        </TooltipProvider>
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  )
}
