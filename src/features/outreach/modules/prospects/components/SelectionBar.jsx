import { Button } from 'src/components/ui/button'

export default function SelectionBar({ count, canWrite, onCampaign, onClear }) {
  return (
    <div className='flex items-center gap-2 rounded-md border border-border bg-surface-soft px-3 py-2 text-sm'>
      {`${count} selected`}
      {canWrite ? <Button size='sm' onClick={onCampaign}>Add to campaign</Button> : null}
      <Button size='sm' variant='outline' onClick={onClear}>Clear</Button>
    </div>
  )
}
