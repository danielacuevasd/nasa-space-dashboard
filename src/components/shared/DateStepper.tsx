import { addDays } from '../../lib/date'
import { formatMediumDate } from '../../lib/format'
import styles from './DateStepper.module.css'

interface DateStepperProps {
  value: string
  onChange: (date: string) => void
  max: string
}

/** Day back / date field / day forward, plus a shortcut back to today. */
function DateStepper({ value, onChange, max }: DateStepperProps) {
  const isToday = value >= max

  return (
    <div className={styles.stepper} role="group" aria-label="Fecha del panel">
      <button
        type="button"
        className={styles.arrow}
        onClick={() => onChange(addDays(value, -1))}
        aria-label="Día anterior"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      <label className={styles.field}>
        <span className="sr-only">Fecha</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="2" />
          <path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" strokeWidth="2" />
        </svg>
        <span className={styles.label} aria-hidden="true">
          {formatMediumDate(value)}
        </span>
        <input
          type="date"
          className={styles.input}
          value={value}
          max={max}
          onChange={(event) => event.target.value && onChange(event.target.value)}
        />
      </label>
      <button
        type="button"
        className={styles.arrow}
        onClick={() => onChange(addDays(value, 1))}
        disabled={isToday}
        aria-label="Día siguiente"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      {!isToday && (
        <button type="button" className={styles.today} onClick={() => onChange(max)}>
          Hoy
        </button>
      )}
    </div>
  )
}

export default DateStepper
