import { useQuery } from '@tanstack/react-query'
import { fetchFromNasa } from '../lib/api'
import { flattenNeoWsFeed, getFeedEndDate } from '../lib/neows'
import type { NeoWsFeedResponse } from '../types/neows'

export function neoWsQueryOptions(startDate: string) {
  return {
    queryKey: ['neows', startDate],
    queryFn: () =>
      fetchFromNasa<NeoWsFeedResponse>('/neo/rest/v1/feed', {
        start_date: startDate,
        end_date: getFeedEndDate(startDate),
      }),
  }
}

export function useNeoWs(startDate: string) {
  return useQuery({
    ...neoWsQueryOptions(startDate),
    select: flattenNeoWsFeed,
    staleTime: 1000 * 60 * 60,
  })
}
