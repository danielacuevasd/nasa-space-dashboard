import { useQuery } from '@tanstack/react-query'
import { fetchRoverPhotos } from '../lib/marsRawImages'
import type { RoverName } from '../types/marsRover'

export function marsRoverPhotosQueryOptions(rover: RoverName, earthDate: string) {
  return {
    queryKey: ['mars-rover-photos', rover, earthDate],
    queryFn: () => fetchRoverPhotos(rover, earthDate),
    staleTime: 1000 * 60 * 60,
  }
}

export function useMarsRoverPhotos(
  rover: RoverName,
  earthDate: string,
  { enabled = true }: { enabled?: boolean } = {},
) {
  return useQuery({ ...marsRoverPhotosQueryOptions(rover, earthDate), enabled })
}
