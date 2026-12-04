import * as Menu from '@radix-ui/react-dropdown-menu'
import { cn } from 'src/lib/cn'

export const DropdownMenu = Menu.Root
export const DropdownMenuTrigger = Menu.Trigger

export function DropdownMenuContent({ className, ...props }) {
  return (
    <Menu.Portal>
      <Menu.Content
        sideOffset={8}
        className={cn(
          'z-50 min-w-[220px] rounded-xl border border-border bg-card p-1 text-sm text-foreground shadow-card',
          className
        )}
        {...props}
      />
    </Menu.Portal>
  )
}

export function DropdownMenuItem({ className, ...props }) {
  return (
    <Menu.Item
      className={cn(
        'flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-2 outline-none data-[highlighted]:bg-white/5',
        className
      )}
      {...props}
    />
  )
}

export function DropdownMenuSeparator(props) {
  return <Menu.Separator className='my-1 h-px bg-border' {...props} />
}
