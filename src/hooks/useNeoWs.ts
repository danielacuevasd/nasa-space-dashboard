import { useQuery } from '@tanstack/react-query'
import { fetchJson } from '../lib/api'
import { flattenNeoWsFeed, getFeedEndDate } from '../lib/neows'
import type { NeoWsFeedResponse } from '../types/neows'

export function neoWsQueryOptions(startDate: string) {
  return {
    queryKey: ['neows', startDate],
    queryFn: () => {
      // Same-origin proxy (api/neows.ts) keeps the NASA API key off the client.
      const url = new URL('/api/neows', window.location.origin)
      url.searchParams.set('start_date', startDate)
      url.searchParams.set('end_date', getFeedEndDate(startDate))
      return fetchJson<NeoWsFeedResponse>(url)
    },
  }
}

export function useNeoWs(startDate: string) {
  return useQuery({
    ...neoWsQueryOptions(startDate),
    select: flattenNeoWsFeed,
    staleTime: 1000 * 60 * 60,
  })
}
