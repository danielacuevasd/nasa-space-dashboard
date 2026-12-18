import type { MouseEvent, ReactNode } from 'react'
import styles from './StatCard.module.css'

interface StatCardProps {
  label: ReactNode
  value: ReactNode
  /** Shown smaller after the value, e.g. "DL". */
  unit?: string
  detail: ReactNode
  href: string
  onNavigate?: (event: MouseEvent<HTMLAnchorElement>) => void
  tone?: 'default' | 'warning'
  isLoading?: boolean
}

function StatCard({
  label,
  value,
  unit,
  detail,
  href,
  onNavigate,
  tone = 'default',
  isLoading = false,
}: StatCardProps) {
  return (
    <a
      href={href}
      onClick={onNavigate}
      className={`${styles.card} ${tone === 'warning' ? styles.warning : ''}`}
      aria-busy={isLoading}
    >
      <span className={styles.label}>{label}</span>
      {isLoading ? (
        <>
          <span className={`${styles.skeleton} ${styles.skeletonValue}`} aria-hidden="true" />
          <span className={`${styles.skeleton} ${styles.skeletonDetail}`} aria-hidden="true" />
          <span className="sr-only">Cargando...</span>
        </>
      ) : (
        <>
          <span className={styles.value}>
            {value}
            {unit && <span className={styles.unit}> {unit}</span>}
          </span>
          <span className={styles.detail}>{detail}</span>
        </>
      )}
    </a>
  )
}

export default StatCard
