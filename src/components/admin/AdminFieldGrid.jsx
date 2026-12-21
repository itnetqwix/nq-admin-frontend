import { cn } from 'src/lib/cn'

const COLS = { 1: 'md:grid-cols-1', 2: 'md:grid-cols-2', 3: 'md:grid-cols-3', 4: 'md:grid-cols-4' }

/** Responsive form grid: one column on phones, `columns` on desktop. Fields fill their cell. */
export default function AdminFieldGrid({ children, columns = 2, className }) {
  return (
    <div className={cn('grid grid-cols-1 items-start gap-3 [&_label]:w-full', COLS[columns] || COLS[2], className)}>{children}</div>
  )
}
