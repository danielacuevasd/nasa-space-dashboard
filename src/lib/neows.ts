import { addDays } from './date'
import type { NearEarthObject, NeoWsFeedResponse } from '../types/neows'

export const FEED_RANGE_DAYS = 7

export function getFeedEndDate(startDate: string): string {
  return addDays(startDate, FEED_RANGE_DAYS)
}

export function flattenNeoWsFeed(feed: NeoWsFeedResponse): NearEarthObject[] {
  return Object.values(feed.near_earth_objects)
    .flat()
    .map((asteroid) => {
      const closeApproach = asteroid.close_approach_data[0]
      return {
        id: asteroid.id,
        name: asteroid.name,
        approachDate: closeApproach.close_approach_date,
        isPotentiallyHazardous: asteroid.is_potentially_hazardous_asteroid,
        missDistanceLunar: Number(closeApproach.miss_distance.lunar),
        relativeVelocityKmPerHour: Number(closeApproach.relative_velocity.kilometers_per_hour),
        estimatedDiameterMinMeters: asteroid.estimated_diameter.meters.estimated_diameter_min,
        estimatedDiameterMaxMeters: asteroid.estimated_diameter.meters.estimated_diameter_max,
      }
    })
    .sort((a, b) => a.approachDate.localeCompare(b.approachDate))
}
