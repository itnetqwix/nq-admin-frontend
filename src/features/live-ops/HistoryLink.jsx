import { useRouter } from 'next/router'
import Icon from 'src/@core/components/icon'
import { Button } from 'src/components/ui/muiBridge'

export default function LiveLessonsHistoryLink() {
  const router = useRouter()
  return (
    <Button variant='outlined' startIcon={<Icon icon='mdi:history' />} onClick={() => router.push('/apps/live-lessons/history')}>
      History & debug
    </Button>
  )
}
