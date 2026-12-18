import type { MarsRoverPhoto } from '../../types/marsRover'
import styles from './PhotoCard.module.css'

interface PhotoCardProps {
  photo: MarsRoverPhoto
  alt: string
  onClick: () => void
}

function PhotoCard({ photo, alt, onClick }: PhotoCardProps) {
  return (
    <button type="button" className={styles.card} onClick={onClick}>
      <img
        className={styles.image}
        src={photo.thumbnailSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
      />
      <span className={styles.camera}>{photo.cameraName}</span>
    </button>
  )
}

export default PhotoCard
