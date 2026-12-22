import { Card } from 'src/components/ui/card'

export default function RulePanel({ title, children }) {
  return (
    <Card className='p-4'>
      <h3 className='mb-2 text-sm font-semibold'>{title}</h3>
      <div className='grid gap-1 text-sm'>{children}</div>
    </Card>
  )
}
