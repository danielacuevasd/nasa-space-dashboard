import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import NeoDailyChart, { NeoDailyChartSkeleton } from './NeoDailyChart'
import NeoTable from './NeoTable'
import ErrorMessage from '../shared/ErrorMessage'
import SectionCard from '../shared/SectionCard'
import SegmentedControl from '../shared/SegmentedControl'
import { neoWsQueryOptions, useNeoWs } from '../../hooks/useNeoWs'
import { addDays } from '../../lib/date'
import { describeError } from '../../lib/errors'
import { formatDateRange } from '../../lib/format'
import { countApproachesByDay, getFeedEndDate, sortByDistance } from '../../lib/neows'
import styles from './NeoSection.module.css'

/** Rows shown before "see all". */
const PREVIEW_ROWS = 6

type View = 'closest' | 'hazardous'

interface NeoSectionProps {
  date: string
  className?: string
}

function NeoSection({ date, className }: NeoSectionProps) {
  const { data: asteroids, isLoading, isError, error, refetch } = useNeoWs(date)
  const [view, setView] = useState<View>('closest')
  const [expanded, setExpanded] = useState(false)
  const queryClient = useQueryClient()

  // The dashboard steps a day at a time: have yesterday's window ready.
  useEffect(() => {
    void queryClient.prefetchQuery(neoWsQueryOptions(addDays(date, -1)))
  }, [date, queryClient])

  const byDistance = asteroids ? sortByDistance(asteroids) : []
  const hazardous = byDistance.filter((asteroid) => asteroid.isPotentiallyHazardous)
  const rows = view === 'closest' ? byDistance : hazardous
  const visibleRows = expanded ? rows : rows.slice(0, PREVIEW_ROWS)

  const changeView = (next: View) => {
    setView(next)
    setExpanded(false)
  }

  return (
    <SectionCard
      id="asteroides"
      title="Asteroides cercanos"
      subtitle={`${formatDateRange(date, getFeedEndDate(date))} · DL = distancia Tierra–Luna (384.400 km)`}
      isLoading={isLoading}
      className={className}
      controls={
        asteroids && (
          <SegmentedControl
            label="Mostrar"
            value={view}
            onChange={changeView}
            options={[
              { value: 'closest', label: 'Más cercanos' },
              { value: 'hazardous', label: `Peligrosos (${hazardous.length})` },
            ]}
          />
        )
      }
    >
      {isLoading && (
        <>
          <span className="sr-only">Cargando asteroides...</span>
          <NeoDailyChartSkeleton />
        </>
      )}

      {isError && (
        <ErrorMessage
          message={`No se pudieron cargar los asteroides: ${describeError(error)}`}
          onRetry={() => void refetch()}
        />
      )}

      {asteroids && asteroids.length === 0 && (
        <p className={styles.empty}>No hay acercamientos registrados para estas fechas.</p>
      )}

      {asteroids && asteroids.length > 0 && (
        <div className={styles.layout}>
          <div className={styles.chart}>
            <NeoDailyChart days={countApproachesByDay(asteroids, date)} />
          </div>
          <div className={styles.list}>
            {rows.length === 0 ? (
              <p className={styles.clear}>
                Ningún asteroide potencialmente peligroso se acerca en estas fechas.
              </p>
            ) : (
              <NeoTable
                asteroids={visibleRows}
                caption={
                  view === 'closest'
                    ? 'Asteroides ordenados por distancia de acercamiento'
                    : 'Asteroides potencialmente peligrosos, ordenados por distancia'
                }
              />
            )}
            {rows.length > PREVIEW_ROWS && (
              <button
                type="button"
                className={styles.toggle}
                onClick={() => setExpanded((value) => !value)}
                aria-expanded={expanded}
              >
                {expanded ? 'Mostrar menos' : `Ver los ${rows.length} asteroides`}
              </button>
            )}
          </div>
        </div>
      )}
    </SectionCard>
  )
}

export default NeoSection
