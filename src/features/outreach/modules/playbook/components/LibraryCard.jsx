import { Button } from 'src/components/ui/button'
import { Card } from 'src/components/ui/card'
import { Chip } from 'src/features/outreach/components'

/** One document in the playbook library. `onOpen(file)` opens a PDF or downloads the rest. */
export default function LibraryCard({ d, onOpen }) {
  return (
    <Card className='flex flex-col gap-2 p-4'>
      <h3 className='text-sm font-semibold'>{d.title}</h3>
      <p className='text-xs text-muted'>{d.use}</p>
      <div><Chip tone='neutral'>{d.when}</Chip></div>
      <div className='mt-auto pt-1'>
        <Button size='sm' variant='outline' onClick={() => onOpen(d.file)}>{d.file.endsWith('.pdf') ? 'Open PDF' : 'Download'}</Button>
      </div>
    </Card>
  )
}
