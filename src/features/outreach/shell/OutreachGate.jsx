import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { AdminLoadingState } from 'src/components/admin/AdminLoadingState'
import AdminEmptyState from 'src/components/admin/AdminEmptyState'
import { Button } from 'src/components/ui/button'
import { Input } from 'src/components/ui/input'
import {
  clearOutreachSession,
  getOutreachToken,
  getOutreachUser,
  loginWithPassword,
  outreachConfigured,
  outreachFetch,
  setOutreachSession,
  ssoWithAdminSession
} from 'src/features/outreach/api'

const RANK = { viewer: 0, marketer: 1, approver: 2, admin: 3 }
const Ctx = createContext({ user: null, can: () => false })

/** `can('approver')` is true when the signed-in outreach role is at least that high. */
export const useOutreachUser = () => useContext(Ctx)

/**
 * Wraps every outreach screen. Signs in with the admin session automatically; if the server has
 * that bridge switched off, shows an email and password form instead.
 */
export default function OutreachGate({ children }) {
  const cachedUser = typeof window === 'undefined' ? null : getOutreachUser()
  const [state, setState] = useState(() => (getOutreachToken() && cachedUser ? 'ready' : 'checking')) // checking | ready | login | error
  const [user, setUser] = useState(cachedUser)
  const [msg, setMsg] = useState('')

  const start = useCallback(async () => {
    if (!(getOutreachToken() && getOutreachUser())) setState('checking')
    try {
      if (getOutreachToken()) {
        const me = await outreachFetch('GET', '/me')
        setUser({ ...getOutreachUser(), ...me })
        return setState('ready')
      }
    } catch {
      clearOutreachSession()
    }
    try {
      const r = await ssoWithAdminSession()
      setOutreachSession(r.token, r.user)
      setUser(r.user)
      setState('ready')
    } catch (e) {
      if (e.status === 404) return setState('login') // bridge not configured on the server
      if (e.status === 403 || e.status === 401) {
        setMsg(e.message)
        return setState('error')
      }
      setMsg(e.message || 'Could not reach the outreach server.')
      setState('error')
    }
  }, [])

  useEffect(() => {
    if (outreachConfigured()) start()
  }, [start])
  useEffect(() => {
    const lost = () => setState('checking') || start()
    window.addEventListener('outreach-auth-lost', lost)
    return () => window.removeEventListener('outreach-auth-lost', lost)
  }, [start])

  if (!outreachConfigured())
    return (
      <AdminEmptyState
        title='Outreach is not connected to this admin yet'
        description='The outreach back end is built into this app at /api/outreach. If you see this, the build is missing its server files: rebuild nq-outreach (npm run bundle:admin) and redeploy.'
      />
    )
  if (state === 'checking') return <AdminLoadingState message='Opening outreach…' />
  if (state === 'error')
    return (
      <AdminEmptyState
        title='Outreach could not sign you in'
        description={msg}
        actionLabel='Try again'
        onAction={start}
      />
    )
  if (state === 'login')
    return (
      <PasswordLogin
        onDone={(t, u) => {
          setOutreachSession(t, u)
          setUser(u)
          setState('ready')
        }}
      />
    )

  const can = role => (RANK[user?.role] ?? -1) >= RANK[role]
  return <Ctx.Provider value={{ user, can }}>{children}</Ctx.Provider>
}

function PasswordLogin({ onDone }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async e => {
    e.preventDefault()
    setBusy(true)
    setErr('')
    try {
      const r = await loginWithPassword(email, password)
      onDone(r.token, r.user)
    } catch (x) {
      setErr(x.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit} className='mx-auto my-8 grid max-w-sm gap-3'>
      <h2 className='text-base font-semibold'>Sign in to outreach</h2>
      <p className='text-sm text-muted'>
        Admin sign-in is not switched on for the outreach server, so use your outreach account.
      </p>
      <Input type='email' placeholder='Email' value={email} onChange={e => setEmail(e.target.value)} />
      <Input type='password' placeholder='Password' value={password} onChange={e => setPassword(e.target.value)} />
      {err ? <p className='text-sm text-danger-fg'>{err}</p> : null}
      <Button type='submit' disabled={busy}>
        Sign in
      </Button>
    </form>
  )
}
