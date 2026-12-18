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

/** "(2018 FQ4)" → "2018 FQ4"; numbered names like "33342 (1998 WT24)" stay as they are. */
export function displayAsteroidName(name: string): string {
  const match = name.match(/^\((.+)\)$/)
  return match ? match[1] : name
}

export function sortByDistance(asteroids: NearEarthObject[]): NearEarthObject[] {
  return [...asteroids].sort((a, b) => a.missDistanceLunar - b.missDistanceLunar)
}

export interface DailyApproachCount {
  date: string
  count: number
  hazardousCount: number
}

/** One entry per day of the feed's window, days without approaches included. */
export function countApproachesByDay(
  asteroids: NearEarthObject[],
  startDate: string,
): DailyApproachCount[] {
  const days: DailyApproachCount[] = []
  for (let date = startDate; date <= getFeedEndDate(startDate); date = addDays(date, 1)) {
    const ofDay = asteroids.filter((asteroid) => asteroid.approachDate === date)
    days.push({
      date,
      count: ofDay.length,
      hazardousCount: ofDay.filter((asteroid) => asteroid.isPotentiallyHazardous).length,
    })
  }
  return days
}

export interface AsteroidSummary {
  total: number
  /** Potentially hazardous asteroids, closest first. */
  hazardous: NearEarthObject[]
  closest?: NearEarthObject
  minPerDay: number
  maxPerDay: number
}

export function summarizeAsteroids(
  asteroids: NearEarthObject[],
  startDate: string,
): AsteroidSummary {
  const byDistance = sortByDistance(asteroids)
  const perDay = countApproachesByDay(asteroids, startDate).map((day) => day.count)
  return {
    total: asteroids.length,
    hazardous: byDistance.filter((asteroid) => asteroid.isPotentiallyHazardous),
    closest: byDistance[0],
    minPerDay: Math.min(...perDay),
    maxPerDay: Math.max(...perDay),
  }
}
