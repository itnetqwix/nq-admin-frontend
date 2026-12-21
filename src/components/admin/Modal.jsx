import * as React from 'react'
import { Dialog, DialogContent, DialogTitle } from 'src/components/ui/dialog'

const WIDTHS = {
  xs: 'w-[min(360px,calc(100vw-2rem))]',
  sm: 'w-[min(520px,calc(100vw-2rem))]',
  md: 'w-[min(720px,calc(100vw-2rem))]',
  lg: 'w-[min(960px,calc(100vw-2rem))]',
  xl: 'w-[min(1200px,calc(100vw-2rem))]'
}

/** Simple modal wrapper. Prefer AdminConfirmDialog for confirmations. */
export default function Modal({ open, handleClose, maxWidth = 'sm', children }) {
  return (
    <Dialog open={!!open} onOpenChange={o => !o && handleClose?.()}>
      <DialogContent aria-describedby={undefined} className={`${WIDTHS[maxWidth] || WIDTHS.sm} max-h-[calc(100dvh-2rem)] overflow-y-auto p-4 sm:p-6`}>
        <DialogTitle className='sr-only'>Dialog</DialogTitle>
        {children}
      </DialogContent>
    </Dialog>
  )
}
