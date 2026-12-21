import Icon from 'src/@core/components/icon'
import { cn } from 'src/lib/cn'

/**
 * Tab strip: hairline underneath, sentence-case labels, scrolls sideways on narrow screens.
 * tabs: [{ value, label, description?, icon?, disabled? }]
 */
export default function AdminTabs({ value, onChange, tabs, className }) {
  const tall = tabs.some(t => t.description)
  return (
    <div className={cn('mb-4 overflow-x-auto border-b border-border', className)}>
      <div role='tablist' className='flex min-w-max'>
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
                'relative flex items-start gap-2 px-3 text-left text-[13px] tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus disabled:opacity-45 sm:px-4',
                tall ? 'min-h-14 py-2' : 'min-h-11 items-center',
                selected ? 'font-semibold text-foreground' : 'font-medium text-muted hover:text-foreground'
              )}
            >
              {tab.icon ? <Icon icon={tab.icon} fontSize={18} /> : null}
              <span>
                <span className='block leading-tight'>{tab.label}</span>
                {tab.description ? <span className='mt-0.5 hidden text-[11px] font-normal text-muted md:block'>{tab.description}</span> : null}
              </span>
              {selected ? <span aria-hidden className='absolute inset-x-0 bottom-0 h-0.5 bg-foreground' /> : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}
