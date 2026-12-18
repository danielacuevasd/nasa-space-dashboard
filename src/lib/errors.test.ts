import { describe, expect, it } from 'vitest'
import { NasaApiError } from './api'
import { describeError } from './errors'
import { getTodayInTimeZone } from './date'

describe('describeError', () => {
  it('explains that a 5xx is a NASA outage', () => {
    expect(describeError(new NasaApiError(503, 'NASA API error: código 503'))).toMatch(
      /no está disponible/,
    )
  })

  it('keeps the original message for other errors', () => {
    expect(describeError(new Error('boom'))).toBe('boom')
  })
})

describe('getTodayInTimeZone', () => {
  it('returns the date in the requested zone', () => {
    // 02:00 UTC on Dec 18 is still Dec 17 in New York.
    const now = new Date('2026-12-18T02:00:00Z')
    expect(getTodayInTimeZone('America/New_York', now)).toBe('2026-12-17')
    expect(getTodayInTimeZone('UTC', now)).toBe('2026-12-18')
  })
})
