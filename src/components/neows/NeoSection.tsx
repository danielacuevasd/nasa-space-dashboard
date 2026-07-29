import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import NeoTimeline, { NeoTimelineSkeleton } from './NeoTimeline'
import NeoList, { NeoListSkeleton } from './NeoList'
import DatePicker from '../shared/DatePicker'
import ErrorMessage from '../shared/ErrorMessage'
import SectionCard from '../shared/SectionCard'
import { neoWsQueryOptions, useNeoWs } from '../../hooks/useNeoWs'
import { addDays, getToday } from '../../lib/date'
import { describeError } from '../../lib/errors'
import { FEED_RANGE_DAYS } from '../../lib/neows'
import styles from './NeoSection.module.css'

function NeoSection() {
  const today = getToday()
  const [startDate, setStartDate] = useState(today)
  const { data: asteroids, isLoading, isError, error } = useNeoWs(startDate)
  const queryClient = useQueryClient()

  useEffect(() => {
    const previousWindowStart = addDays(startDate, -FEED_RANGE_DAYS)
    void queryClient.prefetchQuery(neoWsQueryOptions(previousWindowStart))
  }, [startDate, queryClient])

  return (
    <SectionCard
      title="Asteroides cercanos a la Tierra"
      isLoading={isLoading}
      controls={
        <DatePicker
          value={startDate}
          onChange={setStartDate}
          max={today}
          label="Fecha de inicio para el rango de asteroides cercanos"
        />
      }
    >
      {isLoading && (
        <>
          <span className="sr-only">Cargando asteroides...</span>
          <NeoTimelineSkeleton />
          <NeoListSkeleton />
        </>
      )}

      {isError && (
        <ErrorMessage message={`No se pudieron cargar los asteroides: ${describeError(error)}`} />
      )}

      {asteroids && asteroids.length === 0 && (
        <p className={styles.empty}>
          No se encontraron asteroides cercanos para este rango de fechas. Prueba con otra fecha.
        </p>
      )}

      {asteroids && asteroids.length > 0 && (
        <>
          <NeoTimeline asteroids={asteroids} />
          <NeoList asteroids={asteroids} />
        </>
      )}
    </SectionCard>
  )
}

export default NeoSection
