import styles from './DatePicker.module.css'

interface DatePickerProps {
  value: string
  onChange: (date: string) => void
  max: string
  min?: string
  label: string
}

function DatePicker({ value, onChange, max, min, label }: DatePickerProps) {
  return (
    <input
      type="date"
      className={styles.dateInput}
      value={value}
      min={min}
      max={max}
      aria-label={label}
      onChange={(event) => onChange(event.target.value)}
    />
  )
}

export default DatePicker
