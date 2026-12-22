import { Card } from 'src/components/ui/card'
import { ProgressBar } from 'src/features/outreach/components'
import { CHANNEL_LABEL } from 'src/features/outreach/lib'

const th = 'px-3 py-2 text-left text-xs font-medium text-muted'
const td = 'px-3 py-2 text-sm'

/** Per-channel table; the bar shows contacted relative to the biggest channel. */
export default function ChannelBreakdown({ byChannel }) {
  const max = Math.max(1, ...byChannel.map(x => x.outlets))
  return (
    <Card className='p-4'>
      <h3 className='mb-2 text-sm font-semibold'>By channel</h3>
      {byChannel.length ? (
        <div className='overflow-x-auto'>
          <table className='w-full'>
            <thead><tr>{['Channel', 'Prospects', 'Contacted', 'Replied', 'Booked or live', ''].map(h => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody>
              {byChannel.map(x => (
                <tr key={x.channel} className='border-t border-border'>
                  <td className={td}>{CHANNEL_LABEL[x.channel] || x.channel}</td>
                  <td className={td}>{x.outlets}</td>
                  <td className={td}>{x.contacted}</td>
                  <td className={td}>{x.replied}</td>
                  <td className={td}>{x.won}</td>
                  <td className={`${td} w-[30%]`}>
                    <ProgressBar pct={Math.round((x.contacted / max) * 100)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <span className='text-sm text-muted'>No data.</span>}
    </Card>
  )
}
