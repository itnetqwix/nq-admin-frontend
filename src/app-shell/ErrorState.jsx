import Link from 'next/link'

/** One layout for 401 / 404 / 500 so error screens follow the theme and never depend on images. */
export default function ErrorState({ code, title, message, inShell = false }) {
  return (
    <div className={inShell ? 'py-16' : 'flex min-h-screen items-center justify-center bg-background px-4'}>
      <div className='mx-auto flex max-w-md flex-col items-center gap-3 text-center'>
        <div className='font-mono text-6xl font-semibold tracking-tight text-accent'>{code}</div>
        <h1 className='text-xl font-semibold text-foreground'>{title}</h1>
        <p className='text-sm text-body'>{message}</p>
        <Link href='/home' className='mt-3 inline-flex h-10 items-center rounded-md bg-accent px-5 text-sm font-medium text-on-accent hover:bg-accent/90'>
          Back to Command Center
        </Link>
      </div>
    </div>
  )
}
