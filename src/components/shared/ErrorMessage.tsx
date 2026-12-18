import type { ReactNode } from 'react'
import styles from './ErrorMessage.module.css'

interface ErrorMessageProps {
  message: string
  /** Shows a "Reintentar" button when provided. */
  onRetry?: () => void
  /** Extra content shown after the actions, e.g. a link to an alternative source. */
  children?: ReactNode
}

function ErrorMessage({ message, onRetry, children }: ErrorMessageProps) {
  return (
    <div className={styles.error} role="alert">
      <p className={styles.message}>{message}</p>
      {(onRetry || children) && (
        <div className={styles.actions}>
          {onRetry && (
            <button type="button" className={styles.retry} onClick={onRetry}>
              Reintentar
            </button>
          )}
          {children}
        </div>
      )}
    </div>
  )
}

export default ErrorMessage
