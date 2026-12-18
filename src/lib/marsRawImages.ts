import { addDays } from './date'
import { fetchJson } from './api'
import type {
  CameraGroup,
  CuriosityRawImage,
  CuriosityRawImagesResponse,
  MarsRoverPhoto,
  PerseveranceRawImage,
  PerseveranceRawImagesResponse,
  RoverName,
  RoverPhotosPage,
} from '../types/marsRover'

// The Mars Rover Photos API (api.nasa.gov/mars-photos) was shut down, so photos
// come from JPL's public raw-image feeds, which need no API key and allow CORS.
const CURIOSITY_FEED_URL = 'https://mars.nasa.gov/api/v1/raw_image_items/'
const PERSEVERANCE_FEED_URL = 'https://mars.nasa.gov/rss/api/'

export const PHOTOS_PER_PAGE = 50

/** Feed titles look like "Sol 5107: Right Navigation Camera". */
export function cameraNameFromTitle(title: string, fallback: string): string {
  const separatorIndex = title.indexOf(': ')
  if (separatorIndex === -1) return fallback
  const name = title.slice(separatorIndex + 2).trim()
  return name || fallback
}

const CAMERA_GROUP_PREFIXES: [string, CameraGroup][] = [
  // Curiosity: NAV_*, FHAZ_*, RHAZ_*, MAST_*, CHEMCAM_*, MAHLI, MARDI.
  // Perseverance: NAVCAM_*, FRONT_HAZCAM_*, REAR_HAZCAM_*, MCZ_*, SHERLOC_*, SUPERCAM_*.
  ['NAV', 'navigation'],
  ['FHAZ', 'hazard'],
  ['RHAZ', 'hazard'],
  ['FRONT_HAZCAM', 'hazard'],
  ['REAR_HAZCAM', 'hazard'],
  ['MAST', 'science'],
  ['MCZ', 'science'],
  ['CHEMCAM', 'science'],
  ['SUPERCAM', 'science'],
  ['SHERLOC', 'science'],
  ['MAHLI', 'science'],
  ['MARDI', 'science'],
]

export function cameraGroupOf(instrument: string): CameraGroup {
  const upper = instrument.toUpperCase()
  return CAMERA_GROUP_PREFIXES.find(([prefix]) => upper.startsWith(prefix))?.[1] ?? 'other'
}

export function normalizeCuriosityImage(image: CuriosityRawImage): MarsRoverPhoto {
  return {
    id: `curiosity-${image.id}`,
    sol: image.sol,
    takenAt: image.date_taken,
    cameraName: image.instrument,
    cameraFullName: cameraNameFromTitle(image.title, image.instrument),
    cameraGroup: cameraGroupOf(image.instrument),
    thumbnailSrc: image.url,
    imageSrc: image.url,
  }
}

export function normalizePerseveranceImage(image: PerseveranceRawImage): MarsRoverPhoto {
  const files = image.image_files
  return {
    id: `perseverance-${image.imageid}`,
    sol: image.sol,
    takenAt: image.date_taken_utc,
    cameraName: image.camera.instrument,
    cameraFullName: cameraNameFromTitle(image.title, image.camera.instrument),
    cameraGroup: cameraGroupOf(image.camera.instrument),
    thumbnailSrc: files.medium ?? files.small ?? files.full_res,
    imageSrc: files.large ?? files.full_res,
  }
}

/** Date filters for one UTC day: [earthDate, earthDate + 1). */
function dayConditions(earthDate: string): [string, string] {
  return [`${earthDate}:date_taken:gte`, `${addDays(earthDate, 1)}:date_taken:lt`]
}

async function fetchCuriosityPhotos(earthDate: string): Promise<RoverPhotosPage> {
  const [from, to] = dayConditions(earthDate)
  const url = new URL(CURIOSITY_FEED_URL)
  url.searchParams.set('condition_1', 'msl:mission')
  url.searchParams.set('condition_2', from)
  url.searchParams.set('condition_3', to)
  // Full-size frames sort before thumbnails.
  url.searchParams.set('order', 'sample_type_sort asc,date_taken desc')
  url.searchParams.set('per_page', String(PHOTOS_PER_PAGE))
  url.searchParams.set('page', '0')

  const data = await fetchJson<CuriosityRawImagesResponse>(url)
  const photos = data.items.map(normalizeCuriosityImage)
  return { photos, total: data.total ?? photos.length }
}

async function fetchPerseverancePhotos(earthDate: string): Promise<RoverPhotosPage> {
  const [from, to] = dayConditions(earthDate)
  const url = new URL(PERSEVERANCE_FEED_URL)
  url.searchParams.set('feed', 'raw_images')
  url.searchParams.set('category', 'mars2020')
  url.searchParams.set('feedtype', 'json')
  url.searchParams.set('extended', 'sample_type::full,')
  url.searchParams.set('condition_2', from)
  url.searchParams.set('condition_3', to)
  url.searchParams.set('order', 'sol desc')
  url.searchParams.set('num', String(PHOTOS_PER_PAGE))
  url.searchParams.set('page', '0')

  const data = await fetchJson<PerseveranceRawImagesResponse>(url)
  const photos = data.images.map(normalizePerseveranceImage)
  return { photos, total: data.total_results ?? photos.length }
}

export function fetchRoverPhotos(rover: RoverName, earthDate: string): Promise<RoverPhotosPage> {
  return rover === 'curiosity'
    ? fetchCuriosityPhotos(earthDate)
    : fetchPerseverancePhotos(earthDate)
}
