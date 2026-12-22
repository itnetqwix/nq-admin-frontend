import { safeUrl } from 'src/features/outreach/lib'

/** Link to a page named by data. Renders nothing unless the URL is plain http(s). */
export default function ExternalLink({ href, children }) {
  return safeUrl(href) ? <a className='text-accent underline' href={href} target='_blank' rel='noopener noreferrer'>{children}</a> : null
}
