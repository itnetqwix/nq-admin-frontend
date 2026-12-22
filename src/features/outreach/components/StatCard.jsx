import { Card } from 'src/components/ui/card'

/** Big number with a small label under it. */
export default function StatCard({ label, value }) {
  return (
    <Card className='p-4'>
      <div className='text-2xl font-semibold'>{value}</div>
      <div className='text-xs text-muted'>{label}</div>
    </Card>
  )
}
