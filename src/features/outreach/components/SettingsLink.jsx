import Link from 'next/link'

/** Inline link used wherever a screen tells the reader that something is changed in Settings. */
export default function SettingsLink() {
  return (
    <Link href='/apps/outreach/settings' className='underline underline-offset-2'>
      Settings tab
    </Link>
  )
}
