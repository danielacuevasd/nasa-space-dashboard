import { describe, expect, it } from 'vitest'
import {
  formatDateRange,
  formatLongDate,
  formatMediumDate,
  formatNumber,
  formatWeekdayDay,
  formatWeekdayDayMonth,
} from './format'

describe('date formatting', () => {
  it('formats short labels with the weekday', () => {
    expect(formatWeekdayDay('2026-12-18')).toBe('vie 18')
    expect(formatWeekdayDayMonth('2026-12-19')).toBe('sáb 19 dic')
    expect(formatMediumDate('2026-12-20')).toBe('dom 20 dic 2026')
  })

  it('does not shift the day across time zones', () => {
    // 1 January would become 31 December if parsed as UTC midnight and shown in Chile.
    expect(formatWeekdayDayMonth('2027-01-01')).toBe('vie 1 ene')
  })

  it('formats a long date', () => {
    expect(formatLongDate('2026-12-18')).toBe('viernes, 18 de diciembre de 2026')
  })

  it.each([
    ['2026-12-18', '2026-12-25', '18 – 25 dic 2026'],
    ['2026-11-28', '2026-12-05', '28 nov – 5 dic 2026'],
    ['2026-12-28', '2027-01-04', '28 dic 2026 – 4 ene 2027'],
  ])('formats the range %s to %s', (start, end, expected) => {
    expect(formatDateRange(start, end)).toBe(expected)
  })
})

describe('formatNumber', () => {
  it('uses Spanish separators', () => {
    expect(formatNumber(37490)).toBe('37.490')
    expect(formatNumber(16.673, 1)).toBe('16,7')
  })
})
