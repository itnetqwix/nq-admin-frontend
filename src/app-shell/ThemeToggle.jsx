import { Monitor, Moon, Sun } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from 'src/components/ui/dropdown-menu'
import { useThemeMode } from 'src/design-system/theme/ThemeProvider'
import { cn } from 'src/lib/cn'

const OPTIONS = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor }
]

export default function ThemeToggle() {
  const { preference, resolved, setPreference } = useThemeMode()
  const Current = resolved === 'dark' ? Moon : Sun
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Theme: ${preference}`}
        className='flex h-9 w-9 items-center justify-center rounded-md border border-border text-muted hover:bg-hover hover:text-foreground'
      >
        <Current size={16} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='min-w-[160px]'>
        {OPTIONS.map(({ value, label, Icon }) => (
          <DropdownMenuItem key={value} onSelect={() => setPreference(value)} className={cn(preference === value && 'font-semibold text-accent')}>
            <Icon size={14} />
            {label}
            {preference === value ? <span className='ml-auto text-[10px]'>●</span> : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
