import { Button } from 'src/components/ui/button'

/** Count line plus Export / Starter list / Import / Add (all but Export only for people who can write). */
export default function ProspectToolbar({ total, canWrite, onExport, onSeed, seeding, onImport, onAdd }) {
  return (
    <div className='flex flex-wrap items-center justify-between gap-2'>
      <div className='text-sm text-muted'>{`${total} outlets, newsletters, Instagram pages and creators`}</div>
      <div className='flex flex-wrap gap-2'>
        <Button variant='outline' onClick={onExport}>Export CSV</Button>
        {canWrite ? <Button variant='outline' onClick={onSeed} disabled={seeding}>{seeding ? 'Loading…' : 'Load starter list'}</Button> : null}
        {canWrite ? <Button variant='outline' onClick={onImport}>Import contacts</Button> : null}
        {canWrite ? <Button onClick={onAdd}>Add prospect</Button> : null}
      </div>
    </div>
  )
}
