import { useId } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import styles from './SectionCard.module.css'

interface SectionCardProps {
  title: string
  maxWidth?: number
  controls?: ReactNode
  isLoading?: boolean
  children: ReactNode
}

function SectionCard({
  title,
  maxWidth = 960,
  controls,
  isLoading = false,
  children,
}: SectionCardProps) {
  const titleId = useId()

  return (
    <section
      className={styles.section}
      style={{ '--section-max-width': `${maxWidth}px` } as CSSProperties}
      aria-labelledby={titleId}
    >
      <header className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        {controls && <div className={styles.controls}>{controls}</div>}
      </header>
      <div className={styles.body} aria-live="polite" aria-busy={isLoading}>
        {children}
      </div>
    </section>
  )
}

export default SectionCard
