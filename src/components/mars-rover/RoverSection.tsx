import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import RoverGallery from './RoverGallery'
import { PhotoGridSkeleton } from './PhotoGrid'
import ErrorMessage from '../shared/ErrorMessage'
import SectionCard from '../shared/SectionCard'
import SegmentedControl from '../shared/SegmentedControl'
import { marsRoverPhotosQueryOptions, useMarsRoverPhotos } from '../../hooks/useMarsRoverPhotos'
import { addDays } from '../../lib/date'
import { describeError } from '../../lib/errors'
import { formatLongDate, formatNumber, formatWeekdayDayMonth } from '../../lib/format'
import type { RoverName } from '../../types/marsRover'
import styles from './RoverSection.module.css'

const ROVERS: { value: RoverName; label: string; landingDate: string }[] = [
  { value: 'curiosity', label: 'Curiosity', landingDate: '2012-08-06' },
  { value: 'perseverance', label: 'Perseverance', landingDate: '2021-02-18' },
]

interface RoverSectionProps {
  date: string
  onDateChange: (date: string) => void
  className?: string
}

function RoverSection({ date, onDateChange, className }: RoverSectionProps) {
  const [rover, setRover] = useState<RoverName>('curiosity')
  const roverInfo = ROVERS.find((item) => item.value === rover) ?? ROVERS[0]
  const beforeLanding = date < roverInfo.landingDate

  const { data, isLoading, isError, error, refetch } = useMarsRoverPhotos(rover, date, {
    enabled: !beforeLanding,
  })
  const queryClient = useQueryClient()

  useEffect(() => {
    const previousDay = addDays(date, -1)
    if (previousDay >= roverInfo.landingDate) {
      void queryClient.prefetchQuery(marsRoverPhotosQueryOptions(rover, previousDay))
    }
  }, [date, rover, roverInfo.landingDate, queryClient])

  const firstPhoto = data?.photos[0]
  const subtitle = firstPhoto
    ? `${roverInfo.label} · Sol ${firstPhoto.sol} · ${formatNumber(data.total)} fotos del ${formatWeekdayDayMonth(date)}`
    : `${roverInfo.label} · ${formatWeekdayDayMonth(date)}`

  return (
    <SectionCard
      id="marte"
      title="Fotos de Marte"
      subtitle={subtitle}
      isLoading={isLoading}
      className={className}
      controls={
        <SegmentedControl label="Rover" options={ROVERS} value={rover} onChange={setRover} />
      }
    >
      {beforeLanding && (
        <p className={styles.empty}>
          {roverInfo.label} aterrizó en Marte el {formatLongDate(roverInfo.landingDate)}. Elige una
          fecha posterior o cambia de rover.
        </p>
      )}

      {isLoading && (
        <>
          <span className="sr-only">Cargando fotos...</span>
          <PhotoGridSkeleton />
        </>
      )}

      {isError && (
        <ErrorMessage
          message={`No se pudieron cargar las fotos: ${describeError(error)}`}
          onRetry={() => void refetch()}
        />
      )}

      {data && data.photos.length === 0 && (
        <div className={styles.emptyState}>
          <p className={styles.empty}>
            Todavía no hay fotos de {roverInfo.label} para el {formatLongDate(date)}. Las fotos
            llegan a la Tierra con horas o días de retraso.
          </p>
          <button
            type="button"
            className={styles.emptyAction}
            onClick={() => onDateChange(addDays(date, -1))}
          >
            Ver el día anterior
          </button>
        </div>
      )}

      {data && data.photos.length > 0 && (
        <RoverGallery
          key={`${rover}-${date}`}
          photos={data.photos}
          total={data.total}
          roverLabel={roverInfo.label}
        />
      )}
    </SectionCard>
  )
}

export default RoverSection
