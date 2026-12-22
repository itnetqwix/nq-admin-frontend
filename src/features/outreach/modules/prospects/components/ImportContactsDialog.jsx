import { useState } from 'react'
import { Button } from 'src/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from 'src/components/ui/dialog'
import { cn } from 'src/lib/cn'
import { areaCls } from 'src/features/outreach/components'
import { useImportContacts } from '../hooks'

export default function ImportContactsDialog({ open, onClose }) {
  const [csv, setCsv] = useState('')
  const { out, busy, run } = useImportContacts()
  return (
    <Dialog open={open} onOpenChange={o => !o && onClose()}>
      <DialogContent className='w-[min(640px,calc(100vw-2rem))]'>
        <DialogTitle>Import sourced contacts</DialogTitle>
        <DialogDescription>Paste CSV with the columns outlet, email, role, sourceUrl. sourceUrl is the web page where the address is printed. Rows without it are rejected.</DialogDescription>
        <textarea className={cn(areaCls, 'mt-3 font-mono')} rows={8} value={csv} onChange={e => setCsv(e.target.value)} placeholder={'outlet,email,role,sourceUrl\nMyGolfSpy,editor@example.com,Editor,https://example.com/contact'} />
        {out ? (
          <div className='mt-3 space-y-1 text-sm'>
            <div className={out.rejected ? 'text-warning-fg' : 'text-success-fg'}>{`${out.dryRun ? 'Would add ' : 'Added '}${out.added}, rejected ${out.rejected}.`}</div>
            {(out.results || []).filter(x => x.status === 'rejected').map((x, i) => (
              <div key={i} className='text-xs text-muted'>{`Row ${x.row} (${x.outlet || 'no name'}): ${x.reason}`}</div>
            ))}
          </div>
        ) : null}
        <div className='mt-4 flex gap-2'>
          <Button variant='outline' disabled={busy} onClick={() => run(csv, true)}>Check first</Button>
          <Button disabled={busy} onClick={() => run(csv, false)}>Import</Button>
          <Button variant='outline' onClick={onClose}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
