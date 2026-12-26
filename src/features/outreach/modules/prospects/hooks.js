import { useMemo, useState } from 'react'
import { useRouter } from 'next/router'
import { outreachDownload, outreachFetch, useOutreachMutation, useOutreachQuery } from 'src/features/outreach/api'
import { CHANNELS, notify, notifyError, words } from 'src/features/outreach/lib'

const EMPTY_FILTERS = { channel: '', view: 'table', q: '', status: '', priority: '' }

/** Filter state plus the filtered rows and per-channel counts for the prospect list. */
export function useProspectFilters(all) {
  const [f, setF] = useState(EMPTY_FILTERS)
  const set = (k, v) => setF(s => ({ ...s, [k]: v }))
  const counts = useMemo(() => Object.fromEntries(CHANNELS.map(c => [c, all.filter(o => o.channel === c).length])), [all])
  const rows = useMemo(
    () => all.filter(o => (!f.channel || o.channel === f.channel) && (!f.status || o.status === f.status) && (!f.priority || o.priority === f.priority) && (!f.q || o.name.toLowerCase().includes(f.q.toLowerCase()))),
    [all, f]
  )
  return { f, set, rows, counts }
}

/** Checkbox selection over the visible rows. */
export function useRowSelection(rows) {
  const [sel, setSel] = useState(() => new Set())
  const toggle = (id, on) => setSel(s => { const n = new Set(s); if (on) n.add(id); else n.delete(id); return n })
  const toggleAll = on => setSel(s => { const n = new Set(s); rows.forEach(o => (on ? n.add(o._id) : n.delete(o._id))); return n })
  const clear = () => setSel(new Set())
  const allOn = rows.length > 0 && rows.every(o => sel.has(o._id))
  return { sel, toggle, toggleAll, clear, allOn }
}

export async function exportProspectsCsv() {
  try { await outreachDownload('/export/prospects.csv', 'netqwix-prospects.csv') } catch (e) { notifyError(e) }
}

/** Load (or refresh) the built-in starter list. Safe to run again: it updates, it does not duplicate. */
export function useImportSeed() {
  const m = useOutreachMutation({
    onSuccess: r => notify(`Starter list loaded: ${r.total} prospects (${r.created} added, ${r.updated} updated).`),
    onError: notifyError
  })
  return { load: () => m.mutate({ method: 'POST', path: '/outlets/import-seed' }), pending: m.isPending }
}

/** Move a prospect to a new pipeline stage (board drag and drop). */
export function useMoveProspect() {
  const move = useOutreachMutation()
  return async (id, st) => {
    try {
      await move.mutateAsync({ method: 'PATCH', path: `/outlets/${id}`, body: { status: st, doNotContact: st === 'do_not_contact' ? true : undefined } })
      notify(`Moved to ${words(st)}`)
    } catch (x) { notifyError(x) }
  }
}

/** Create a prospect, then open its record. */
export function useAddProspect(onClose) {
  const router = useRouter()
  const m = useOutreachMutation()
  const submit = async f => {
    try {
      const o = await m.mutateAsync({
        method: 'POST',
        path: '/outlets',
        body: { name: f.name, channel: f.channel, handle: f.handle || undefined, followers: f.followers ? Number(f.followers) : undefined, advertiseUrl: f.url || undefined }
      })
      onClose()
      router.push(`/apps/outreach/prospects/${o._id}`)
    } catch (e) {
      notifyError(e)
    }
  }
  return { submit, pending: m.isPending }
}

/** Create a campaign from the selected prospects, then open the campaigns list. */
export function useCreateCampaign(ids, onDone) {
  const router = useRouter()
  const m = useOutreachMutation()
  const submit = async ({ name, goal }) => {
    try {
      const r = await m.mutateAsync({ method: 'POST', path: '/campaigns', body: { name, goal, outletIds: ids } })
      onDone()
      notify(`Campaign created${r.skippedDoNotContact ? ` (${r.skippedDoNotContact} do-not-contact skipped)` : ''}.`)
      router.push('/apps/outreach/campaigns')
    } catch (e) {
      notifyError(e)
    }
  }
  return { submit, pending: m.isPending }
}

/** Dry-run or real CSV contact import. */
export function useImportContacts() {
  const [out, setOut] = useState(null)
  const [busy, setBusy] = useState(false)
  const run = async (csv, dryRun) => {
    setBusy(true)
    try {
      const r = await outreachFetch('POST', '/import/contacts', { csv, dryRun })
      setOut({ dryRun, ...r })
      if (!dryRun && r.added) notify('Contacts added.')
    } catch (e) {
      notifyError(e)
    } finally {
      setBusy(false)
    }
  }
  return { out, busy, run }
}

/** Every write on the prospect record. Each action resolves to the server result, or null if it failed (already toasted). */
export function useRecordActions(id, manual) {
  const router = useRouter()
  const m = useOutreachMutation()
  const [drafting, setDrafting] = useState(false)
  const call = async (method, path, body, ok) => {
    try {
      const r = await m.mutateAsync({ method, path, body })
      if (ok) notify(ok)
      return r
    } catch (e) {
      notifyError(e)
      return null
    }
  }
  const addContact = c => call('POST', `/outlets/${id}/contacts`, { email: c.email, sourceUrl: c.sourceUrl, role: c.role || undefined }, 'Contact added.')
  const saveProfile = async prof => {
    const a = await call('PATCH', `/outlets/${id}`, { timezone: prof.tz })
    if (!a) return
    await call('PATCH', `/outlets/${id}/profile`, { handle: prof.handle || undefined, followers: prof.followers ? Number(prof.followers) : undefined }, 'Saved.')
  }
  const draft = async ({ tpl, to, pl }) => {
    setDrafting(true)
    try {
      const d = await m.mutateAsync({ method: 'POST', path: '/drafts', body: { outletId: id, template: manual ? 'J' : tpl, toEmail: to || undefined, personalLine: pl } })
      router.push(`/apps/outreach/review/${d._id}`)
    } catch (e) {
      notifyError(e)
    } finally {
      setDrafting(false)
    }
  }
  const logTouch = note => call('POST', `/outlets/${id}/touch`, { channel: manual ? 'instagram_dm' : 'contact_form', note: note || undefined }, 'Logged. Follow-up clock started.')
  const saveRate = rate =>
    call('POST', `/outlets/${id}/rate-card`, { amount: Number(rate.amount), claimedReach: rate.reach ? Number(rate.reach) : undefined, proofSeen: rate.proof }, 'Rate card recorded. See Paid placements.')
  return { pending: m.isPending, drafting, addContact, saveProfile, draft, logTouch, saveRate }
}

/** Start the prep agent for one outlet, then call `onStarted(runId)`. Also reports why it cannot run, if so. */
export function usePrepAgent(outletId, onStarted) {
  const info = useOutreachQuery('/agents')
  const start = useOutreachMutation({ onSuccess: r => onStarted(r.runId), onError: notifyError })
  const prep = Array.isArray(info.data?.agents) ? info.data.agents.find(a => a.name === 'prep') : null
  let blockedReason = ''
  if (info.isLoading) blockedReason = 'Checking whether agents are available…'
  else if (info.error) blockedReason = 'Could not check agents right now.'
  else if (!prep) blockedReason = 'The draft-prep agent is not set up.'
  else if (prep.available === false) blockedReason = String(prep.why || 'The draft-prep agent is unavailable.')
  const run = template => start.mutate({ method: 'POST', path: '/agents/prep/run', body: { input: { outletId, template } } })
  return { blockedReason, busy: start.isPending, run }
}
