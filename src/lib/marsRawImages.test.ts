import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  cameraGroupOf,
  cameraNameFromTitle,
  fetchRoverPhotos,
  normalizeCuriosityImage,
  normalizePerseveranceImage,
} from './marsRawImages'

describe('cameraNameFromTitle', () => {
  it('takes the text after "Sol N: "', () => {
    expect(cameraNameFromTitle('Sol 5107: Right Navigation Camera', 'NAV_RIGHT_B')).toBe(
      'Right Navigation Camera',
    )
  })

  it('trims the trailing space in Perseverance titles', () => {
    expect(
      cameraNameFromTitle('Mars Perseverance Sol 2071: WATSON Camera ', 'SHERLOC_WATSON'),
    ).toBe('WATSON Camera')
  })

  it('falls back when the title has no separator', () => {
    expect(cameraNameFromTitle('Untitled', 'NAV_LEFT_B')).toBe('NAV_LEFT_B')
  })
})

describe('cameraGroupOf', () => {
  it.each([
    ['NAV_LEFT_B', 'navigation'],
    ['NAVCAM_RIGHT', 'navigation'],
    ['FHAZ_RIGHT_B', 'hazard'],
    ['FRONT_HAZCAM_LEFT_A', 'hazard'],
    ['REAR_HAZCAM_RIGHT', 'hazard'],
    ['MAST_LEFT', 'science'],
    ['MCZ_RIGHT', 'science'],
    ['SHERLOC_WATSON', 'science'],
    ['SKYCAM', 'other'],
  ])('groups %s as %s', (instrument, group) => {
    expect(cameraGroupOf(instrument)).toBe(group)
  })
})

describe('normalizeCuriosityImage', () => {
  it('maps a raw item to a MarsRoverPhoto', () => {
    const photo = normalizeCuriosityImage({
      id: 1284520,
      imageid: 'CR0_758176284EDR',
      sol: 4063,
      date_taken: '2024-01-10T17:30:10.000Z',
      title: 'Sol 4063: Chemistry & Camera (ChemCam)',
      instrument: 'CHEMCAM_RMI',
      url: 'https://mars.nasa.gov/msl-raw-images/a.JPG',
      is_thumbnail: false,
    })

    expect(photo).toEqual({
      id: 'curiosity-1284520',
      sol: 4063,
      takenAt: '2024-01-10T17:30:10.000Z',
      cameraName: 'CHEMCAM_RMI',
      cameraFullName: 'Chemistry & Camera (ChemCam)',
      cameraGroup: 'science',
      thumbnailSrc: 'https://mars.nasa.gov/msl-raw-images/a.JPG',
      imageSrc: 'https://mars.nasa.gov/msl-raw-images/a.JPG',
    })
  })
})

describe('normalizePerseveranceImage', () => {
  it('uses the medium file for the grid and the large one for the lightbox', () => {
    const photo = normalizePerseveranceImage({
      imageid: 'SIF_2071',
      sol: 2071,
      date_taken_utc: '2026-12-18T00:20:13.983',
      title: 'Mars Perseverance Sol 2071: WATSON Camera ',
      camera: { instrument: 'SHERLOC_WATSON' },
      image_files: {
        small: 'small.jpg',
        medium: 'medium.jpg',
        large: 'large.jpg',
        full_res: 'full.png',
      },
    })

    expect(photo.id).toBe('perseverance-SIF_2071')
    expect(photo.thumbnailSrc).toBe('medium.jpg')
    expect(photo.imageSrc).toBe('large.jpg')
    expect(photo.cameraFullName).toBe('WATSON Camera')
  })

  it('falls back to full_res when sized files are missing', () => {
    const photo = normalizePerseveranceImage({
      imageid: 'X',
      sol: 1,
      date_taken_utc: '2021-02-19T00:00:00',
      title: 'Sol 1: Navcam',
      camera: { instrument: 'NAVCAM_LEFT' },
      image_files: { full_res: 'full.png' },
    })

    expect(photo.thumbnailSrc).toBe('full.png')
    expect(photo.imageSrc).toBe('full.png')
  })
})

describe('fetchRoverPhotos', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function stubFetch(body: unknown) {
    const mockFetch = vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve(body) })
    vi.stubGlobal('fetch', mockFetch)
    return mockFetch
  }

  it('queries the Curiosity feed for a single UTC day', async () => {
    const mockFetch = stubFetch({ items: [], total: 209 })

    const page = await fetchRoverPhotos('curiosity', '2024-01-31')

    expect(page).toEqual({ photos: [], total: 209 })
    const url = mockFetch.mock.calls[0][0] as URL
    expect(url.pathname).toBe('/api/v1/raw_image_items/')
    expect(url.searchParams.get('condition_1')).toBe('msl:mission')
    expect(url.searchParams.get('condition_2')).toBe('2024-01-31:date_taken:gte')
    expect(url.searchParams.get('condition_3')).toBe('2024-02-01:date_taken:lt')
  })

  it('queries the Perseverance feed for a single UTC day', async () => {
    const mockFetch = stubFetch({ images: [], total_results: 28 })

    const page = await fetchRoverPhotos('perseverance', '2026-12-18')

    expect(page).toEqual({ photos: [], total: 28 })
    const url = mockFetch.mock.calls[0][0] as URL
    expect(url.pathname).toBe('/rss/api/')
    expect(url.searchParams.get('category')).toBe('mars2020')
    expect(url.searchParams.get('condition_2')).toBe('2026-12-18:date_taken:gte')
    expect(url.searchParams.get('condition_3')).toBe('2026-12-19:date_taken:lt')
  })

  it('rejects with the HTTP status on a failed response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 503, statusText: 'Service Unavailable' }),
    )

    await expect(fetchRoverPhotos('curiosity', '2024-01-10')).rejects.toMatchObject({
      status: 503,
    })
  })
})
