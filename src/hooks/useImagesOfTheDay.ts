import { useQuery } from '@tanstack/react-query'
import { fetchImagesOfTheDay } from '../lib/imageOfTheDay'

/** The whole feed in one request; picking a date then needs no further fetches. */
export function useImagesOfTheDay() {
  return useQuery({
    queryKey: ['image-of-the-day'],
    queryFn: fetchImagesOfTheDay,
    staleTime: 1000 * 60 * 60,
  })
}
