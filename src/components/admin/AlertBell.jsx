import { useContext } from 'react'
import { useRouter } from 'next/router'
import { useQuery } from '@tanstack/react-query'
import Icon from 'src/@core/components/icon'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { useAdminRealtime } from 'src/context/AdminRealtimeContext'
import { useInvalidateOnAdminEvent } from 'src/hooks/useAdminLive'
import { getAlertCount } from 'src/services/commandApi'
import { queryKeys } from 'src/services/queryKeys'
import { Tooltip, TooltipContent, TooltipTrigger } from 'src/components/ui/tooltip'

/** Open-alert count in the top bar. Hidden entirely for roles that cannot open the inbox. */
export default function AlertBell() {
  const router = useRouter()
  const ability = useContext(AbilityContext)
  const allowed = ability?.can('read', 'admin-nav-ops-logs') ?? true
  const { socketConnected } = useAdminRealtime()

  const { data } = useQuery({
    queryKey: queryKeys.alertCount,
    queryFn: getAlertCount,
    enabled: allowed,
    retry: false,
    refetchInterval: socketConnected ? 120_000 : 45_000
  })
  useInvalidateOnAdminEvent('ADMIN_OPS_EVENT_CREATED', queryKeys.alertCount, { throttleMs: 3000 })

  if (!allowed) return null
  const open = data?.open ?? 0
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type='button'
          onClick={() => router.push('/apps/alerts')}
          aria-label={open ? `${open} open alerts` : 'Alerts'}
          className='relative rounded-lg p-2 text-foreground hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus'
        >
          <Icon icon='mdi:bell-outline' fontSize={22} />
          {open ? (
            <span className='absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold leading-none text-on-accent'>
              {open > 99 ? '99+' : open}
            </span>
          ) : null}
        </button>
      </TooltipTrigger>
      <TooltipContent>{open ? `${open} open alert${open === 1 ? '' : 's'}` : 'No open alerts'}</TooltipContent>
    </Tooltip>
  )
}
