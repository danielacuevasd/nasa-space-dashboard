export function formatLocalDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getToday(): string {
  return formatLocalDate(new Date())
}

export function addDays(dateString: string, days: number): string {
  const [year, month, day] = dateString.split('-').map(Number)
  return formatLocalDate(new Date(year, month - 1, day + days))
}

/** The calendar date (YYYY-MM-DD) of an instant in the given IANA time zone. */
export function formatDateInTimeZone(instant: Date, timeZone: string): string {
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(instant)
}

/** Today's date (YYYY-MM-DD) in the given IANA time zone. */
export function getTodayInTimeZone(timeZone: string, now: Date = new Date()): string {
  return formatDateInTimeZone(now, timeZone)
}
