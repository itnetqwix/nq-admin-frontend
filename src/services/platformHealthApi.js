import { adminFetch } from 'src/services/http'
import { getFinanceOpsDashboard } from 'src/services/financeApi'
import { getOpsStats } from 'src/services/opsApi'

export async function getMessagingHealth() {
  const res = await adminFetch('/admin/messaging-health')
  const data = await res.json()
  if (!res.ok && res.status !== 503) {
    throw new Error(data?.message || 'Failed to load messaging health')
  }
  return data?.data ?? data
}

/** Aggregates finance ops, ops stats, and messaging health for the platform hub. */
export async function getPlatformHealthSnapshot() {
  const [messaging, financeOps, opsStats] = await Promise.allSettled([
    getMessagingHealth(),
    getFinanceOpsDashboard(),
    getOpsStats()
  ])

  return {
    messaging: messaging.status === 'fulfilled' ? messaging.value : { error: messaging.reason?.message },
    financeOps: financeOps.status === 'fulfilled' ? financeOps.value : { error: financeOps.reason?.message },
    opsStats: opsStats.status === 'fulfilled' ? opsStats.value : { error: opsStats.reason?.message }
  }
}
