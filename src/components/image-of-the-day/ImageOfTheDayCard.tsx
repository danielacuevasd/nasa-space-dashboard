import { useImagesOfTheDay } from '../../hooks/useImagesOfTheDay'
import { describeError } from '../../lib/errors'
import { formatLongDate } from '../../lib/format'
import { IMAGE_OF_THE_DAY_PAGE_URL, findImageForDate } from '../../lib/imageOfTheDay'
import ErrorMessage from '../shared/ErrorMessage'
import styles from './ImageOfTheDayCard.module.css'

interface ImageOfTheDayCardProps {
  /** The dashboard's date; NASA publishes on weekdays, so the card may show an earlier one. */
  date: string
}

function ImageOfTheDayCard({ date }: ImageOfTheDayCardProps) {
  const { data: images, isLoading, isError, error, refetch } = useImagesOfTheDay()
  const image = images ? findImageForDate(images, date) : undefined

  return (
    <article className={styles.card} aria-labelledby="iotd-title" aria-busy={isLoading}>
      {isLoading && <div className={styles.mediaSkeleton} aria-hidden="true" />}

      {image && (
        <a
          className={styles.mediaLink}
          href={image.fullImageUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`${image.title}: abrir en resolución completa`}
        >
          <img className={styles.media} src={image.imageUrl} alt={image.title} decoding="async" />
        </a>
      )}

      <div className={styles.body}>
        <span className={styles.eyebrow}>Imagen del día · NASA</span>

        {isLoading && <span className="sr-only">Cargando la imagen del día...</span>}

        {isError && (
          <ErrorMessage
            message={`No se pudo cargar: ${describeError(error)}`}
            onRetry={() => void refetch()}
          >
            <a href={IMAGE_OF_THE_DAY_PAGE_URL} target="_blank" rel="noreferrer">
              Ver en nasa.gov
            </a>
          </ErrorMessage>
        )}

        {images && !image && (
          <>
            <h2 id="iotd-title" className={styles.title}>
              Sin imagen para esta fecha
            </h2>
            <p className={styles.description}>
              NASA solo ofrece las imágenes de los últimos meses. Elige una fecha más reciente.
            </p>
          </>
        )}

        {image && (
          <>
            <h2 id="iotd-title" className={styles.title}>
              {image.title}
            </h2>
            <p className={styles.date}>
              {image.date === date
                ? formatLongDate(image.date)
                : `${formatLongDate(image.date)} (no hubo imagen el día elegido)`}
            </p>
            {image.description && <p className={styles.description}>{image.description}</p>}
            <div className={styles.links}>
              <a href={image.fullImageUrl} target="_blank" rel="noreferrer">
                Ver en grande
              </a>
              <a href={image.pageUrl} target="_blank" rel="noreferrer">
                Ver en nasa.gov
              </a>
            </div>
          </>
        )}
      </div>
    </article>
  )
}

export default ImageOfTheDayCard
