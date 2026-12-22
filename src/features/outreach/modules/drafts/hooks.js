import { useEffect, useRef, useState } from 'react'
import { outreachFetch, useOutreachMutation } from 'src/features/outreach/api'
import { notifyError } from 'src/features/outreach/lib'

/** State for the draft editor: fields, live rule check (debounced), and the guarded action runner. */
export function useDraftEditor(m) {
  const [subject, setSubject] = useState(m.subject || '')
  const [body, setBody] = useState(m.body || '')
  const [findings, setFindings] = useState(m.findings || [])
  const [busy, setBusy] = useState(false)
  const timer = useRef(null)
  const first = useRef(true)
  const mutation = useOutreachMutation()

  useEffect(() => {
    if (first.current) {
      first.current = false
      return undefined
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(async () => {
      try {
        const r = await outreachFetch('POST', '/lint', { subject, body })
        setFindings(r.findings || [])
      } catch {}
    }, 350)
    return () => clearTimeout(timer.current)
  }, [subject, body])

  const changed = subject !== (m.subject || '') || body !== (m.body || '')
  const call = (method, path, payload) => mutation.mutateAsync({ method, path, body: payload })
  const save = async () => {
    if (changed) await call('PATCH', `/drafts/${m._id}`, { subject, body })
  }
  /** Run `fn` with the buttons disabled; a refusal is toasted and its findings shown. */
  const act = async fn => {
    setBusy(true)
    try {
      await fn()
    } catch (e) {
      notifyError(e)
      if (e?.data?.findings) setFindings(e.data.findings)
    } finally {
      setBusy(false)
    }
  }
  return { subject, setSubject, body, setBody, findings, busy, call, save, act }
}

/** Confirm that a person opened the piece an agent-written personal line relies on. */
export const useConfirmPersonalLine = () => useOutreachMutation({ onError: notifyError })
