import { useState } from 'react'
import Lightbox from 'yet-another-react-lightbox'
import 'yet-another-react-lightbox/styles.css'
import PhotoGrid from './PhotoGrid'
import { formatNumber } from '../../lib/format'
import type { CameraGroup, MarsRoverPhoto } from '../../types/marsRover'
import styles from './RoverGallery.module.css'

/** Photos shown before "see all": two rows of three with the "more" tile. */
const PREVIEW_COUNT = 5

const CAMERA_GROUP_LABELS: Record<CameraGroup, string> = {
  navigation: 'Navegación',
  hazard: 'Peligros',
  science: 'Ciencia y color',
  other: 'Otras',
}

type Filter = CameraGroup | 'all'

interface RoverGalleryProps {
  photos: MarsRoverPhoto[]
  /** Photos taken that day in all; `photos` holds only the first page. */
  total: number
  roverLabel: string
}

function RoverGallery({ photos, total, roverLabel }: RoverGalleryProps) {
  const [filter, setFilter] = useState<Filter>('all')
  const [expanded, setExpanded] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const groups = (Object.keys(CAMERA_GROUP_LABELS) as CameraGroup[])
    .map((group) => ({
      group,
      count: photos.filter((photo) => photo.cameraGroup === group).length,
    }))
    .filter((item) => item.count > 0)

  const filtered = filter === 'all' ? photos : photos.filter((p) => p.cameraGroup === filter)
  const visible = expanded ? filtered : filtered.slice(0, PREVIEW_COUNT)
  const hiddenCount = filtered.length - visible.length

  const describe = (photo: MarsRoverPhoto) =>
    `Foto de ${roverLabel} (sol ${photo.sol}) tomada por la cámara ${photo.cameraFullName}`

  return (
    <>
      {groups.length > 1 && (
        <div className={styles.chips} role="group" aria-label="Filtrar por cámara">
          <FilterChip
            label="Todas"
            count={photos.length}
            active={filter === 'all'}
            onClick={() => setFilter('all')}
          />
          {groups.map(({ group, count }) => (
            <FilterChip
              key={group}
              label={CAMERA_GROUP_LABELS[group]}
              count={count}
              active={filter === group}
              onClick={() => setFilter(group)}
            />
          ))}
        </div>
      )}

      <PhotoGrid photos={visible} getAlt={describe} onPhotoClick={setLightboxIndex}>
        {hiddenCount > 0 && (
          <button type="button" className={styles.moreTile} onClick={() => setExpanded(true)}>
            <span className={styles.moreCount}>+{hiddenCount}</span>
            <span>Ver todas</span>
          </button>
        )}
      </PhotoGrid>

      {(expanded || total > photos.length) && (
        <div className={styles.footer}>
          {total > photos.length && (
            <span>
              Se muestran las primeras {photos.length} de {formatNumber(total)} fotos del día.
            </span>
          )}
          {expanded && filtered.length > PREVIEW_COUNT && (
            <button type="button" className={styles.linkButton} onClick={() => setExpanded(false)}>
              Mostrar menos
            </button>
          )}
        </div>
      )}

      <Lightbox
        open={lightboxIndex !== null}
        close={() => setLightboxIndex(null)}
        index={lightboxIndex ?? 0}
        slides={filtered.map((photo) => ({ src: photo.imageSrc, alt: describe(photo) }))}
      />
    </>
  )
}

interface FilterChipProps {
  label: string
  count: number
  active: boolean
  onClick: () => void
}

function FilterChip({ label, count, active, onClick }: FilterChipProps) {
  return (
    <button
      type="button"
      className={`${styles.chip} ${active ? styles.chipActive : ''}`}
      aria-pressed={active}
      onClick={onClick}
    >
      {label} <span className={styles.chipCount}>{count}</span>
    </button>
  )
}

export default RoverGallery
