import { Button } from 'src/components/ui/button'
import { useOutreachMutation } from 'src/features/outreach/api'
import { notify, notifyError, runPassMessage } from 'src/features/outreach/lib'

/** Runs one scheduler pass now (send what is due, read replies). Owns its own mutation so any screen can drop it in. */
export default function RunPassButton({ size, pendingLabel }) {
  const run = useOutreachMutation({ onSuccess: r => notify(runPassMessage(r)), onError: notifyError })
  return (
    <Button variant='outline' size={size} disabled={run.isPending} onClick={() => run.mutate({ method: 'POST', path: '/scheduler/run' })}>
      {run.isPending && pendingLabel ? pendingLabel : 'Run a pass now'}
    </Button>
  )
}
