import MobileNotice from 'src/app-shell/MobileNotice'
import Image from 'next/image'
import Icon from 'src/@core/components/icon'
import themeConfig from 'src/configs/themeConfig'
import { GridBg } from 'src/components/ui/grid-bg'
import { Badge } from 'src/components/ui/badge'

const HIGHLIGHTS = [
  { icon: 'mdi:shield-lock-outline', title: 'Role-based access and MFA', body: 'Granular permissions, trusted devices, and audited admin sessions.' },
  { icon: 'mdi:broadcast', title: 'Live operations desk', body: 'Lessons, alerts, finance, and diagnostics in one console.' },
  { icon: 'mdi:clipboard-check-outline', title: 'Full audit trail', body: 'Sensitive actions keep the actor, time, and request reference.' }
]

function detectEnvLabel() {
  const url = String(process.env.NEXT_PUBLIC_API_BASE_URL || '').toLowerCase()
  if (url.includes('localhost') || url.includes('127.0.0.1')) return 'Local Dev'
  if (url.includes('staging') || url.includes('.online')) return 'Staging'
  return 'Production'
}

export default function OpsAuthShell({
  eyebrow = 'Admin Console',
  title,
  subtitle,
  children,
  footerNote = 'Invite-only · Protected by role-based access control'
}) {
  const env = detectEnvLabel()
  return (
    <div data-theme='dark' className='relative flex min-h-[100dvh] flex-col overflow-x-hidden bg-background text-foreground lg:flex-row'>
      <section className='relative hidden w-[46%] flex-col justify-between overflow-hidden border-r border-border p-10 lg:flex'>
        <GridBg />
        <div className='relative'>
          <div className='mb-8 flex items-center gap-3'>
            <Image src='/images/favicon.png' alt='' width={36} height={36} />
            <div>
              <div className='text-sm font-semibold'>{themeConfig.templateName || 'NetQwix'}</div>
              <div className='font-mono text-[10px] uppercase tracking-[0.16em] text-muted'>Admin</div>
            </div>
          </div>
          <Badge variant='live'>{env}</Badge>
          <h2 className='mt-6 max-w-md text-3xl font-semibold tracking-tight'>The desk for people, money, and live lessons.</h2>
        </div>
        <ul className='relative space-y-4'>
          {HIGHLIGHTS.map(item => (
            <li key={item.title} className='flex gap-3'>
              <span className='mt-0.5 text-accent'><Icon icon={item.icon} fontSize={18} /></span>
              <span>
                <div className='text-sm font-medium'>{item.title}</div>
                <div className='text-sm text-muted'>{item.body}</div>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className='flex flex-1 flex-col justify-center px-4 py-10 sm:px-8'>
        <div className='mx-auto w-full max-w-md'>
          <div className='mb-6 lg:hidden'>
            <div className='text-sm font-semibold'>{themeConfig.templateName || 'NetQwix'}</div>
            <Badge className='mt-2' variant='live'>{env}</Badge>
          </div>
          <MobileNotice />
          <div className='font-mono text-[11px] uppercase tracking-[0.12em] text-muted'>{eyebrow}</div>
          <h1 className='mt-2 text-2xl font-semibold tracking-tight'>{title}</h1>
          {subtitle ? <p className='mt-2 text-sm text-muted'>{subtitle}</p> : null}
          <div className='mt-6'>{children}</div>
          <p className='mt-8 text-xs text-muted'>{footerNote}</p>
        </div>
      </section>
    </div>
  )
}
