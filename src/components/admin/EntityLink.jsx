import NextLink from 'next/link'
import { useEntityDrawer } from 'src/features/entity-drawers/EntityDrawerContext'
import { cn } from 'src/lib/cn'

/**
 * Any id or name that has a detail view. Click opens it in the side drawer without leaving the
 * page; the href is a real URL so middle-click / copy-link / open-in-new-tab also work.
 */
export default function EntityLink({ type, id, children, mono = false, className }) {
  const { hrefFor, open } = useEntityDrawer()
  if (!id) return <span>{children ?? '—'}</span>
  return (
    <NextLink
      href={hrefFor(type, id)}
      shallow
      scroll={false}
      onClick={e => {
        // Let modified clicks (new tab / window) use the plain href.
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return
        e.preventDefault()
        e.stopPropagation()
        open(type, id)
      }}
      className={cn('rounded-sm text-link no-underline hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent', mono && 'font-mono text-xs', className)}
    >
      {children ?? id}
    </NextLink>
  )
}
