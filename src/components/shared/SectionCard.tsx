import { useId } from 'react'
import type { ReactNode } from 'react'
import styles from './SectionCard.module.css'

interface SectionCardProps {
  title: string
  /** Anchor for the navigation, e.g. "marte". */
  id?: string
  subtitle?: ReactNode
  controls?: ReactNode
  isLoading?: boolean
  className?: string
  children: ReactNode
}

function SectionCard({
  title,
  id,
  subtitle,
  controls,
  isLoading = false,
  className,
  children,
}: SectionCardProps) {
  const titleId = useId()

  return (
    <section id={id} className={`${styles.section} ${className ?? ''}`} aria-labelledby={titleId}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {controls && <div className={styles.controls}>{controls}</div>}
      </header>
      <div className={styles.body} aria-busy={isLoading}>
        {children}
      </div>
    </section>
  )
}

export default SectionCard
