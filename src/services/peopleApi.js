import { adminApi } from 'src/services/adminApi'

export const getGrowthOverview = days => adminApi.get('/admin/growth/overview', { query: { days } })
export const getGrowthFunnel = (days, role = 'Trainee') => adminApi.get('/admin/growth/funnel', { query: { days, role } })
export const getGrowthCohorts = ({ granularity = 'week', cohorts = 12, role = 'Trainee', metric = 'retention' } = {}) =>
  adminApi.get('/admin/growth/cohorts', { query: { granularity, cohorts, role, metric } })
export const getGrowthSegments = () => adminApi.get('/admin/growth/segments')
export const getGrowthSupply = () => adminApi.get('/admin/growth/supply')
export const getUserTrajectory = userId => adminApi.get(`/admin/users/${encodeURIComponent(userId)}/trajectory`)
export const getUserMetrics = ids => adminApi.post('/admin/users/metrics', { ids })
export const getGrowthHistory = days => adminApi.get('/admin/growth/history', { query: { days } })
export const getApiHistory = days => adminApi.get('/admin/system/api-history', { query: { days } })
export const getGrowthAcquisition = days => adminApi.get('/admin/growth/acquisition', { query: { days } })
/** Curated list of external tools plus whether each is set up on the server (names only, no secrets). */
export const getIntegrations = () => adminApi.get('/admin/integrations')
export const getGrowthPosthog = days => adminApi.get('/admin/growth/posthog', { query: { days } })
export const getGrowthPlanNudges = days => adminApi.get('/admin/growth/plan-nudges', { query: { days } })
export const getGrowthPlanRenewals = days => adminApi.get('/admin/growth/plan-renewals', { query: { days } })
