import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { apodQueryOptions, useApod } from '../../hooks/useApod'
import { addDays, getToday } from '../../lib/date'
import { describeError } from '../../lib/errors'
import DatePicker from '../shared/DatePicker'
import ErrorMessage from '../shared/ErrorMessage'
import SectionCard from '../shared/SectionCard'
import styles from './ApodCard.module.css'

const MIN_DATE = '1995-06-16'

function ApodCard() {
  const today = getToday()
  const [date, setDate] = useState(today)
  const { data, isLoading, isError, error } = useApod(date)
  const queryClient = useQueryClient()

  useEffect(() => {
    const previousDay = addDays(date, -1)
    if (previousDay >= MIN_DATE) {
      void queryClient.prefetchQuery(apodQueryOptions(previousDay))
    }
  }, [date, queryClient])

  return (
    <SectionCard
      title="Astronomy Picture of the Day"
      maxWidth={720}
      isLoading={isLoading}
      controls={
        <DatePicker
          value={date}
          onChange={setDate}
          min={MIN_DATE}
          max={today}
          label="Fecha para la imagen astronómica del día"
        />
      }
    >
      {isLoading && <p className={styles.status}>Cargando...</p>}

      {isError && <ErrorMessage message={`No se pudo cargar la imagen: ${describeError(error)}`} />}

      {data && (
        <div className={styles.content}>
          {data.media_type === 'image' ? (
            <img className={styles.media} src={data.url} alt={data.title} decoding="async" />
          ) : (
            <iframe className={styles.media} src={data.url} title={data.title} allowFullScreen />
          )}
          <h3 className={styles.itemTitle}>{data.title}</h3>
          {data.copyright && <p className={styles.copyright}>© {data.copyright}</p>}
          <p className={styles.explanation}>{data.explanation}</p>
        </div>
      )}
    </SectionCard>
  )
}

export default ApodCard
