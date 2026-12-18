import { describe, expect, it } from 'vitest'
import {
  countApproachesByDay,
  displayAsteroidName,
  flattenNeoWsFeed,
  getFeedEndDate,
  summarizeAsteroids,
} from './neows'
import type { NearEarthObject, NeoWsAsteroid, NeoWsFeedResponse } from '../types/neows'

function buildAsteroid(
  overrides: Partial<NeoWsAsteroid> & { closeApproachDate: string },
): NeoWsAsteroid {
  return {
    id: overrides.id ?? '1',
    name: overrides.name ?? '(2015 KN18)',
    absolute_magnitude_h: 20,
    estimated_diameter: {
      kilometers: { estimated_diameter_min: 0.1, estimated_diameter_max: 0.2 },
      meters: { estimated_diameter_min: 100, estimated_diameter_max: 200 },
      miles: { estimated_diameter_min: 0.06, estimated_diameter_max: 0.12 },
      feet: { estimated_diameter_min: 328, estimated_diameter_max: 656 },
    },
    is_potentially_hazardous_asteroid: overrides.is_potentially_hazardous_asteroid ?? false,
    close_approach_data: [
      {
        close_approach_date: overrides.closeApproachDate,
        close_approach_date_full: `${overrides.closeApproachDate} 12:00`,
        epoch_date_close_approach: 0,
        relative_velocity: {
          kilometers_per_second: '10',
          kilometers_per_hour: '36000.5',
          miles_per_hour: '22370',
        },
        miss_distance: {
          astronomical: '0.1',
          lunar: '35.024',
          kilometers: '15000000',
          miles: '9320000',
        },
        orbiting_body: 'Earth',
      },
    ],
  }
}

describe('getFeedEndDate', () => {
  it('adds 7 days within the same month', () => {
    expect(getFeedEndDate('2024-06-01')).toBe('2024-06-08')
  })

  it('rolls over into the next month', () => {
    expect(getFeedEndDate('2024-01-28')).toBe('2024-02-04')
  })

  it('rolls over into the next year', () => {
    expect(getFeedEndDate('2024-12-28')).toBe('2025-01-04')
  })

  it('handles a leap year February correctly', () => {
    expect(getFeedEndDate('2024-02-25')).toBe('2024-03-03')
  })

  it('handles a non-leap year February correctly', () => {
    expect(getFeedEndDate('2023-02-25')).toBe('2023-03-04')
  })
})

describe('flattenNeoWsFeed', () => {
  it('flattens asteroids grouped by date into a single sorted array', () => {
    const feed: NeoWsFeedResponse = {
      element_count: 2,
      near_earth_objects: {
        '2024-06-02': [buildAsteroid({ id: '2', name: 'Later', closeApproachDate: '2024-06-02' })],
        '2024-06-01': [
          buildAsteroid({ id: '1', name: 'Earlier', closeApproachDate: '2024-06-01' }),
        ],
      },
    }

    const result = flattenNeoWsFeed(feed)

    expect(result).toHaveLength(2)
    expect(result.map((asteroid) => asteroid.approachDate)).toEqual(['2024-06-01', '2024-06-02'])
    expect(result[0].name).toBe('Earlier')
  })

  it('coerces miss distance and velocity strings to numbers', () => {
    const feed: NeoWsFeedResponse = {
      element_count: 1,
      near_earth_objects: {
        '2024-06-01': [buildAsteroid({ closeApproachDate: '2024-06-01' })],
      },
    }

    const [asteroid] = flattenNeoWsFeed(feed)

    expect(asteroid.missDistanceLunar).toBe(35.024)
    expect(asteroid.relativeVelocityKmPerHour).toBe(36000.5)
    expect(typeof asteroid.missDistanceLunar).toBe('number')
  })

  it('preserves the potentially-hazardous flag', () => {
    const feed: NeoWsFeedResponse = {
      element_count: 1,
      near_earth_objects: {
        '2024-06-01': [
          buildAsteroid({
            closeApproachDate: '2024-06-01',
            is_potentially_hazardous_asteroid: true,
          }),
        ],
      },
    }

    const [asteroid] = flattenNeoWsFeed(feed)

    expect(asteroid.isPotentiallyHazardous).toBe(true)
  })
})

function nearEarthObject(
  overrides: Partial<NearEarthObject> & Pick<NearEarthObject, 'id' | 'approachDate'>,
): NearEarthObject {
  return {
    name: `(${overrides.id})`,
    isPotentiallyHazardous: false,
    missDistanceLunar: 50,
    relativeVelocityKmPerHour: 40000,
    estimatedDiameterMinMeters: 10,
    estimatedDiameterMaxMeters: 20,
    ...overrides,
  }
}

describe('displayAsteroidName', () => {
  it('drops the parentheses around provisional designations', () => {
    expect(displayAsteroidName('(2018 FQ4)')).toBe('2018 FQ4')
  })

  it('keeps numbered names as they are', () => {
    expect(displayAsteroidName('33342 (1998 WT24)')).toBe('33342 (1998 WT24)')
  })
})

describe('countApproachesByDay', () => {
  it('covers every day of the window, including days without approaches', () => {
    const days = countApproachesByDay(
      [
        nearEarthObject({ id: 'a', approachDate: '2026-12-18' }),
        nearEarthObject({ id: 'b', approachDate: '2026-12-18', isPotentiallyHazardous: true }),
        nearEarthObject({ id: 'c', approachDate: '2026-12-20' }),
      ],
      '2026-12-18',
    )

    expect(days).toHaveLength(8)
    expect(days[0]).toEqual({ date: '2026-12-18', count: 2, hazardousCount: 1 })
    expect(days[1]).toEqual({ date: '2026-12-19', count: 0, hazardousCount: 0 })
    expect(days[2].count).toBe(1)
    expect(days[7].date).toBe('2026-12-25')
  })
})

describe('summarizeAsteroids', () => {
  it('finds the closest asteroid and the hazardous ones, closest first', () => {
    const summary = summarizeAsteroids(
      [
        nearEarthObject({ id: 'far', approachDate: '2026-12-18', missDistanceLunar: 90 }),
        nearEarthObject({ id: 'near', approachDate: '2026-12-19', missDistanceLunar: 16.7 }),
        nearEarthObject({
          id: 'h2',
          approachDate: '2026-12-20',
          missDistanceLunar: 77,
          isPotentiallyHazardous: true,
        }),
        nearEarthObject({
          id: 'h1',
          approachDate: '2026-12-21',
          missDistanceLunar: 39,
          isPotentiallyHazardous: true,
        }),
      ],
      '2026-12-18',
    )

    expect(summary.total).toBe(4)
    expect(summary.closest?.id).toBe('near')
    expect(summary.hazardous.map((asteroid) => asteroid.id)).toEqual(['h1', 'h2'])
    expect(summary.minPerDay).toBe(0)
    expect(summary.maxPerDay).toBe(1)
  })

  it('handles an empty window', () => {
    const summary = summarizeAsteroids([], '2026-12-18')

    expect(summary.total).toBe(0)
    expect(summary.closest).toBeUndefined()
    expect(summary.hazardous).toEqual([])
  })
})
