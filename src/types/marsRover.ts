export type RoverName = 'curiosity' | 'perseverance'

/** Coarse grouping of the rovers' many instruments, for filtering. */
export type CameraGroup = 'navigation' | 'hazard' | 'science' | 'other'

/** A rover photo, normalized from either JPL raw-image feed. */
export interface MarsRoverPhoto {
  id: string
  sol: number
  /** UTC timestamp of when the image was taken. */
  takenAt: string
  /** Short instrument id, e.g. "NAV_LEFT_B". */
  cameraName: string
  /** Human-readable camera name, e.g. "Left Navigation Camera". */
  cameraFullName: string
  cameraGroup: CameraGroup
  /** Image sized for the grid. */
  thumbnailSrc: string
  /** Largest image suited to the lightbox. */
  imageSrc: string
}

export interface RoverPhotosPage {
  /** The first page of the day's photos (at most PHOTOS_PER_PAGE). */
  photos: MarsRoverPhoto[]
  /** How many photos the rover took that day in all. */
  total: number
}

/** Raw item from the Curiosity feed (mars.nasa.gov/api/v1/raw_image_items). */
export interface CuriosityRawImage {
  id: number
  imageid: string
  sol: number
  date_taken: string
  title: string
  instrument: string
  url: string
  is_thumbnail: boolean
}

export interface CuriosityRawImagesResponse {
  items: CuriosityRawImage[]
  total: number
}

/** Raw item from the Perseverance feed (mars.nasa.gov/rss/api, feed=raw_images). */
export interface PerseveranceRawImage {
  imageid: string
  sol: number
  date_taken_utc: string
  title: string
  camera: { instrument: string }
  image_files: {
    small?: string
    medium?: string
    large?: string
    full_res: string
  }
}

export interface PerseveranceRawImagesResponse {
  images: PerseveranceRawImage[]
  total_results: number
}
