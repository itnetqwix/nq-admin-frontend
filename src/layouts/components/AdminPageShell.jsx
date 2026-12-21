import Icon from 'src/@core/components/icon'
import { AdminLoadingState } from 'src/components/admin/AdminLoadingState'

export function AdminPageSection({ title, subtitle, description, children, withDivider = false, action, icon }) {
  const desc = subtitle || description
  return (
    <section className={withDivider ? 'border-t border-border pt-4' : ''}>
      {title ? (
        <div className='mb-3 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between'>
          <div className='min-w-0'>
            <div className='flex items-start gap-2'>
              {icon ? (
                <span className='mt-0.5 text-live'>
                  <Icon icon={icon} fontSize={18} />
                </span>
              ) : null}
              <div>
                <h2 className='text-base font-semibold'>{title}</h2>
                {desc ? <p className='mt-1 max-w-3xl text-sm text-muted'>{desc}</p> : null}
              </div>
            </div>
          </div>
          {action ? <div className='shrink-0'>{action}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  )
}

export default function AdminPageShell({
  title,
  subtitle,
  eyebrow,
  icon,
  actions,
  action,
  children,
  loading = false,
  loadingMessage = 'Loading…',
  bare = false
}) {
  // The top bar breadcrumb already names the section, so the old mono eyebrow is not rendered.
  const resolvedEyebrow = null
  void eyebrow
  const cleanTitle = typeof title === 'string' ? title.replace(/\.\s*$/, '') : title
  const headerActions = actions ?? action

  const header = (
    <div className='mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between'>
      <div className='flex min-w-0 items-start gap-3'>
        {icon ? (
          <div className='flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-live/15 text-live'>
            <Icon icon={icon} fontSize={22} />
          </div>
        ) : null}
        <div className='min-w-0'>
          {resolvedEyebrow ? (
            <div className='mb-1 font-mono text-[11px] uppercase tracking-[0.08em] text-muted'>{resolvedEyebrow}</div>
          ) : null}
          <h1 className='text-[22px] font-semibold tracking-tight md:text-2xl'>{cleanTitle}</h1>
          {subtitle ? <p className='mt-1 max-w-3xl text-sm text-muted'>{subtitle}</p> : null}
        </div>
      </div>
      {headerActions ? <div className='flex flex-wrap items-center gap-2'>{headerActions}</div> : null}
    </div>
  )

  if (bare) {
    return (
      <div className='min-w-0'>
        {header}
        {loading ? <AdminLoadingState message={loadingMessage} /> : children}
      </div>
    )
  }

  return (
    <div className='min-w-0 overflow-x-clip'>
      {header}
      <div className='min-w-0 rounded-xl border border-border bg-card p-3 shadow-card sm:p-4'>
        {loading ? <AdminLoadingState message={loadingMessage} /> : children}
      </div>
    </div>
  )
}
