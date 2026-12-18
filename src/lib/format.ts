// Spanish date and number formatting for the UI. Dates are YYYY-MM-DD calendar
// strings, never instants, so they are parsed by hand and never shift a day.

const WEEKDAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

function parts(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay()
  return { year, month, day, weekday: WEEKDAYS[weekday], monthName: MONTHS[month - 1] }
}

/** "2026-12-18" → "vie 18". */
export function formatWeekdayDay(date: string): string {
  const { weekday, day } = parts(date)
  return `${weekday} ${day}`
}

/** "2026-12-19" → "sáb 19 dic". */
export function formatWeekdayDayMonth(date: string): string {
  const { weekday, day, monthName } = parts(date)
  return `${weekday} ${day} ${monthName}`
}

/** "2026-12-18" → "vie 18 dic 2026". */
export function formatMediumDate(date: string): string {
  const { year } = parts(date)
  return `${formatWeekdayDayMonth(date)} ${year}`
}

/** "2026-12-18", "2026-12-25" → "18 – 25 dic 2026"; across months/years it spells both out. */
export function formatDateRange(start: string, end: string): string {
  const a = parts(start)
  const b = parts(end)
  if (a.year !== b.year) {
    return `${a.day} ${a.monthName} ${a.year} – ${b.day} ${b.monthName} ${b.year}`
  }
  if (a.month !== b.month) {
    return `${a.day} ${a.monthName} – ${b.day} ${b.monthName} ${b.year}`
  }
  return `${a.day} – ${b.day} ${b.monthName} ${b.year}`
}

const longDateFormat = new Intl.DateTimeFormat('es-CL', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

/** "2026-12-18" → "viernes, 18 de diciembre de 2026". */
export function formatLongDate(date: string): string {
  return longDateFormat.format(new Date(`${date}T00:00:00Z`))
}

/** Spanish grouping and decimal comma: 37490 → "37.490", 16.67 (1) → "16,7". */
export function formatNumber(value: number, fractionDigits = 0): string {
  return new Intl.NumberFormat('es-CL', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value)
}
