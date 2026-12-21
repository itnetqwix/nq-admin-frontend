import { cn } from 'src/lib/cn'

/** Standard height for full-page admin data tables: 420px phone, 520px tablet, up to 760px desktop. */
export const ADMIN_LIST_GRID_CLASS = 'h-[420px] sm:h-[520px] md:h-[min(71vh,760px)]'

/** `height` (a CSS length or number) overrides the standard responsive height. */
export default function AdminGridContainer({ children, height, className }) {
  return (
    <div
      className={cn('w-full min-w-0 min-h-[320px] overflow-x-auto [-webkit-overflow-scrolling:touch]', height == null && ADMIN_LIST_GRID_CLASS, className)}
      style={height == null ? undefined : { height }}
    >
      {children}
    </div>
  )
}
