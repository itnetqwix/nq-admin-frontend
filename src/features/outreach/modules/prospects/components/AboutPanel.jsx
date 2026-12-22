import ExternalLink from './ExternalLink'
import { Panel } from './FormBits'

export default function AboutPanel({ o }) {
  return (
    <Panel title='About'>
      {o.whyFit ? <p className='text-sm'><b>Why it fits: </b>{o.whyFit}</p> : null}
      {o.pitchAngle ? <p className='mt-1 text-sm'><b>Angle: </b>{o.pitchAngle}</p> : null}
      {o.caution ? <div className='mt-2 rounded-md border border-warning-border bg-warning-bg p-2 text-sm text-warning-fg'>{o.caution}</div> : null}
      <div className='mt-2 flex gap-3 text-sm'>
        <ExternalLink href={o.contactUrl}>Contact page</ExternalLink>
        <ExternalLink href={o.advertiseUrl}>Advertise page</ExternalLink>
      </div>
    </Panel>
  )
}
