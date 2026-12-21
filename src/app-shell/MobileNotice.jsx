import { useEffect, useState } from 'react'
import { Monitor, X } from 'lucide-react'

const STORAGE_KEY = 'nq-admin-mobile-notice-dismissed'
const QUERY = '(max-width: 767px)'

/**
 * Shown to anyone opening the admin on a phone-sized screen. The console stays
 * usable on mobile, but tables, finance tools and logs are built for a wide
 * screen, so we say so up front. Dismissal lasts for the browser session.
 */
export default function MobileNotice() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia(QUERY)
    let dismissed = false
    try {
      dismissed = window.sessionStorage.getItem(STORAGE_KEY) === '1'
    } catch (_) {}
    const sync = () => setShow(mq.matches && !dismissed)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  if (!show) return null

  const dismiss = () => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1')
    } catch (_) {}
    setShow(false)
  }

  return (
    <div
      role='status'
      className='mb-3 flex items-start gap-3 rounded-lg border border-info-border bg-info-bg p-3 text-info-fg md:hidden'
    >
      <Monitor size={18} className='mt-0.5 shrink-0' aria-hidden />
      <p className='min-w-0 flex-1 text-sm'>
        <span className='font-semibold'>Best on a computer.</span> The admin works on your phone, but tables, finance and
        logs are easier to read on a larger screen. Use the web version on a laptop or desktop for the full experience.
      </p>
      <button
        type='button'
        onClick={dismiss}
        aria-label='Dismiss'
        className='-m-1 rounded-md p-1 hover:bg-hover'
      >
        <X size={16} />
      </button>
    </div>
  )
}
