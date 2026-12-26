import { Button } from 'src/components/ui/button'
import { errorText } from 'src/features/outreach/api'

export default function SaveBar({ form }) {
  const idle = !form.changeCount && !form.invalid
  return (
    <div className='sticky bottom-0 z-10 flex flex-wrap items-center justify-end gap-3 rounded-xl border border-border bg-card p-3'>
      {form.saveError ? <p className='mr-auto whitespace-pre-line text-sm text-danger-fg' role='alert'>{errorText(form.saveError)}</p> : null}
      <span className='text-xs text-muted'>{form.changeCount ? `${form.changeCount} unsaved change${form.changeCount === 1 ? '' : 's'}` : 'No unsaved changes'}</span>
      <Button type='button' variant='outline' disabled={idle || form.saving} onClick={form.discard}>Discard</Button>
      <Button type='button' disabled={!form.changeCount || form.invalid || form.saving} onClick={form.submit}>{form.saving ? 'Saving…' : 'Save changes'}</Button>
    </div>
  )
}
