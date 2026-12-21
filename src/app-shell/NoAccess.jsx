import Link from 'next/link'
import { ShieldAlert } from 'lucide-react'

/** Shown inside the app shell when the admin is signed in but their role cannot open this page. */
export default function NoAccess() {
  return (
    <div role='alert' className='mx-auto mt-16 flex max-w-md flex-col items-center gap-3 rounded-xl border border-border bg-card p-8 text-center shadow-card'>
      <span className='flex h-12 w-12 items-center justify-center rounded-full bg-warning-bg text-warning-fg'>
        <ShieldAlert size={22} />
      </span>
      <h1 className='text-lg font-semibold text-foreground'>You don&apos;t have access to this page</h1>
      <p className='text-sm text-body'>
        Your admin role does not include this area. If you need it, ask a SuperAdmin to update your role.
      </p>
      <Link href='/home' className='mt-2 inline-flex h-9 items-center rounded-md bg-accent px-4 text-sm font-medium text-on-accent hover:bg-accent/90'>
        Back to Command Center
      </Link>
    </div>
  )
}
