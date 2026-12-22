import { useOutreachMutation } from 'src/features/outreach/api'
import { notify, notifyError } from 'src/features/outreach/lib'

const num = v => (v === '' || v == null ? undefined : Number(v))

/** Save one placement's status, proof flags and results. */
export function useSavePlacement(p, onClose) {
  const save = useOutreachMutation({
    onSuccess: () => { notify('Saved.'); onClose() },
    onError: notifyError
  })
  const submit = ({ status, proof, paidLabel, r }) =>
    save.mutate({
      method: 'PATCH',
      path: `/placements/${p._id}`,
      body: { status, proofReceived: proof, labelledPaid: paidLabel, spend: num(r.spend), clicks: num(r.clicks), signups: num(r.signups), bookings: num(r.bookings) }
    })
  return { submit, pending: save.isPending }
}
