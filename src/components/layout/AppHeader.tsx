import DateStepper from '../shared/DateStepper'
import { SECTIONS } from '../../lib/sections'
import styles from './AppHeader.module.css'

interface AppHeaderProps {
  date: string
  today: string
  onDateChange: (date: string) => void
  activeSection: string
  /** Hidden on phones, where tabs take its place. */
  showNavigation: boolean
}

function AppHeader({ date, today, onDateChange, activeSection, showNavigation }: AppHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <a
          href="#resumen"
          className={styles.brand}
          aria-label="NASA Space Dashboard, ir al resumen"
        >
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <circle cx="14" cy="14" r="5" fill="var(--color-accent-violet)" />
            <ellipse
              cx="14"
              cy="14"
              rx="12"
              ry="5"
              stroke="var(--color-accent-cyan)"
              strokeWidth="1.5"
              transform="rotate(-25 14 14)"
            />
          </svg>
          <span className={styles.brandName}>NASA Space Dashboard</span>
        </a>
        {showNavigation && (
          <nav aria-label="Secciones" className={styles.nav}>
            {SECTIONS.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className={`${styles.navLink} ${activeSection === section.id ? styles.navLinkActive : ''}`}
                aria-current={activeSection === section.id ? 'location' : undefined}
              >
                {section.label}
              </a>
            ))}
          </nav>
        )}
        <div className={styles.date}>
          <DateStepper value={date} onChange={onDateChange} max={today} />
        </div>
      </div>
    </header>
  )
}

export default AppHeader
