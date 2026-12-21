import * as Dialog from '@radix-ui/react-dialog'
import { cn } from 'src/lib/cn'

export const Sheet = Dialog.Root
export const SheetTrigger = Dialog.Trigger
export const SheetClose = Dialog.Close

export function SheetContent({ className, side = 'left', children, ...props }) {
  const sideClass =
    side === 'right' ? 'right-0 top-0 h-full w-80' : 'left-0 top-0 h-full w-72'
  return (
    <Dialog.Portal>
      <Dialog.Overlay className='fixed inset-0 z-40 bg-overlay' />
      <Dialog.Content className={cn('fixed z-50 border-r border-sidebar-border bg-sidebar text-sidebar-fg shadow-drawer', sideClass, className)} aria-describedby={undefined} {...props}>
        <Dialog.Title className='sr-only'>Navigation</Dialog.Title>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  )
}
