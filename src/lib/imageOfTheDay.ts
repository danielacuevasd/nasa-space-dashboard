import { fetchText } from './api'
import { formatDateInTimeZone } from './date'
import type { ImageOfTheDay } from '../types/imageOfTheDay'

// NASA's official "Image of the Day" RSS feed: the latest 60 images (about three
// months, weekdays only). It needs no API key and allows CORS. It cannot be paged,
// so older images are out of reach.
export const IMAGE_OF_THE_DAY_FEED_URL = 'https://www.nasa.gov/feeds/iotd-feed/'
export const IMAGE_OF_THE_DAY_PAGE_URL = 'https://www.nasa.gov/image-of-the-day/'

export const NASA_TIME_ZONE = 'America/New_York'

const DISPLAY_WIDTH = 1200

/** nasa.gov uploads resize on the fly with ?w=; originals can weigh 5 MB. */
export function resizedImageUrl(url: string, width: number): string {
  if (!url.startsWith('https://www.nasa.gov/wp-content/uploads/')) return url
  const resized = new URL(url)
  resized.searchParams.set('w', String(width))
  return resized.toString()
}

function childText(item: Element, tagName: string): string {
  return item.getElementsByTagName(tagName)[0]?.textContent?.trim() ?? ''
}

/** Parses the feed into images, newest first. Items without an image are skipped. */
export function parseImageOfTheDayFeed(xml: string): ImageOfTheDay[] {
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  if (doc.getElementsByTagName('parsererror').length > 0) {
    throw new Error('El feed de NASA Image of the Day no es XML válido')
  }

  const images: ImageOfTheDay[] = []
  for (const item of doc.getElementsByTagName('item')) {
    const fullImageUrl = item.getElementsByTagName('enclosure')[0]?.getAttribute('url')
    const publishedAt = new Date(childText(item, 'pubDate'))
    if (!fullImageUrl || Number.isNaN(publishedAt.getTime())) continue

    const pageUrl = childText(item, 'link')
    images.push({
      id: childText(item, 'guid') || pageUrl || fullImageUrl,
      title: childText(item, 'title'),
      description: childText(item, 'description'),
      date: formatDateInTimeZone(publishedAt, NASA_TIME_ZONE),
      imageUrl: resizedImageUrl(fullImageUrl, DISPLAY_WIDTH),
      fullImageUrl,
      pageUrl: pageUrl || IMAGE_OF_THE_DAY_PAGE_URL,
    })
  }

  return images.sort((a, b) => b.date.localeCompare(a.date))
}

/**
 * The image for a date: the one published that day or, on days without one
 * (weekends, holidays), the latest before it. Expects images newest first.
 */
export function findImageForDate(images: ImageOfTheDay[], date: string): ImageOfTheDay | undefined {
  return images.find((image) => image.date <= date)
}

export async function fetchImagesOfTheDay(): Promise<ImageOfTheDay[]> {
  const xml = await fetchText(new URL(IMAGE_OF_THE_DAY_FEED_URL))
  return parseImageOfTheDayFeed(xml)
}
