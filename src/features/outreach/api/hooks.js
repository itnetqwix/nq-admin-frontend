import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { outreachFetch } from './client'

const KEY = 'outreach'
/** GET with caching. `path` like '/outlets?channel=magazine'. */
export const useOutreachQuery = (path, options = {}) =>
  useQuery({
    queryKey: [KEY, path],
    queryFn: () => outreachFetch('GET', path),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    placeholderData: previous => previous,
    ...options
  })

/** Write call. `mutate({ method, path, body })`; refreshes every outreach query when done. */
export function useOutreachMutation(options = {}) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ method = 'POST', path, body }) => outreachFetch(method, path, body),
    ...options,
    onSuccess: (...a) => {
      qc.invalidateQueries({ queryKey: [KEY] })
      options.onSuccess?.(...a)
    }
  })
}
export const useRefreshOutreach = () => {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: [KEY] })
}
