import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import Lightbox from 'yet-another-react-lightbox'
import 'yet-another-react-lightbox/styles.css'
import RoverSelector from './RoverSelector'
import PhotoGrid, { PhotoGridSkeleton } from './PhotoGrid'
import DatePicker from '../shared/DatePicker'
import ErrorMessage from '../shared/ErrorMessage'
import SectionCard from '../shared/SectionCard'
import { marsRoverPhotosQueryOptions, useMarsRoverPhotos } from '../../hooks/useMarsRoverPhotos'
import { addDays, getToday } from '../../lib/date'
import { describeError } from '../../lib/errors'
import type { RoverName } from '../../types/marsRover'
import styles from './RoverSection.module.css'

const ROVER_LANDING_DATES: Record<RoverName, string> = {
  curiosity: '2012-08-06',
  perseverance: '2021-02-18',
}

function RoverSection() {
  const today = getToday()
  const [rover, setRover] = useState<RoverName>('curiosity')
  const [earthDate, setEarthDate] = useState(today)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const { data: photos, isLoading, isError, error } = useMarsRoverPhotos(rover, earthDate)
  const queryClient = useQueryClient()

  useEffect(() => {
    const previousDay = addDays(earthDate, -1)
    if (previousDay >= ROVER_LANDING_DATES[rover]) {
      void queryClient.prefetchQuery(marsRoverPhotosQueryOptions(rover, previousDay))
    }
  }, [earthDate, rover, queryClient])

  return (
    <SectionCard
      title="Mars Rover Photos"
      isLoading={isLoading}
      controls={
        <>
          <RoverSelector value={rover} onChange={setRover} />
          <DatePicker
            value={earthDate}
            onChange={setEarthDate}
            min={ROVER_LANDING_DATES[rover]}
            max={today}
            label="Fecha terrestre para las fotos del rover"
          />
        </>
      }
    >
      {isLoading && (
        <>
          <span className="sr-only">Cargando fotos...</span>
          <PhotoGridSkeleton />
        </>
      )}

      {isError && (
        <ErrorMessage message={`No se pudieron cargar las fotos: ${describeError(error)}`} />
      )}

      {photos && photos.length === 0 && (
        <p className={styles.empty}>
          No hay fotos disponibles para esta fecha. Prueba con otra fecha.
        </p>
      )}

      {photos && photos.length > 0 && <PhotoGrid photos={photos} onPhotoClick={setLightboxIndex} />}

      <Lightbox
        open={lightboxIndex !== null}
        close={() => setLightboxIndex(null)}
        index={lightboxIndex ?? 0}
        slides={(photos ?? []).map((photo) => ({
          src: photo.img_src,
          alt: `Foto de ${photo.rover.name} tomada por la cámara ${photo.camera.full_name}`,
        }))}
      />
    </SectionCard>
  )
}

export default RoverSection
