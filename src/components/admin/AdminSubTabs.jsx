import { cn } from 'src/lib/cn'

/**
 * Secondary pill nav inside a main tab, scrollable on narrow screens.
 * tabs: [{ value, label, disabled? }]
 */
export default function AdminSubTabs({ value, onChange, tabs = [], className }) {
  return (
    <div className={cn('mb-4 overflow-x-auto pb-px', className)}>
      <div role='tablist' className='flex min-w-max gap-1.5'>
        {tabs.map(tab => {
          const selected = tab.value === value
          return (
            <button
              key={tab.value}
              type='button'
              role='tab'
              aria-selected={selected}
              disabled={tab.disabled}
              onClick={() => onChange(tab.value)}
              className={cn(
                'min-h-8 rounded-full border px-3 py-1 text-xs tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-45',
                selected
                  ? 'border-foreground bg-foreground font-semibold text-surface'
                  : 'border-border bg-surface font-medium text-body hover:border-muted hover:bg-surface-soft'
              )}
            >
              {tab.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
