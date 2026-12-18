import type { ReactNode } from 'react'
import PhotoCard from './PhotoCard'
import type { MarsRoverPhoto } from '../../types/marsRover'
import styles from './PhotoGrid.module.css'

interface PhotoGridProps {
  photos: MarsRoverPhoto[]
  getAlt: (photo: MarsRoverPhoto) => string
  onPhotoClick: (index: number) => void
  /** Extra tiles after the photos, such as "see all". */
  children?: ReactNode
}

function PhotoGrid({ photos, getAlt, onPhotoClick, children }: PhotoGridProps) {
  return (
    <div className={styles.grid}>
      {photos.map((photo, index) => (
        <PhotoCard
          key={photo.id}
          photo={photo}
          alt={getAlt(photo)}
          onClick={() => onPhotoClick(index)}
        />
      ))}
      {children}
    </div>
  )
}

export default PhotoGrid

const SKELETON_PLACEHOLDER_COUNT = 6

export function PhotoGridSkeleton() {
  return (
    <div className={styles.grid} aria-hidden="true">
      {Array.from({ length: SKELETON_PLACEHOLDER_COUNT }).map((_, index) => (
        <div key={index} className={styles.skeletonCard} />
      ))}
    </div>
  )
}
