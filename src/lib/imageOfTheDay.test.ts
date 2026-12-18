// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  fetchImagesOfTheDay,
  findImageForDate,
  parseImageOfTheDayFeed,
  resizedImageUrl,
} from './imageOfTheDay'

// Trimmed from the real feed at https://www.nasa.gov/feeds/iotd-feed/.
const FEED_XML = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>NASA Image of the Day</title>
  <item>
    <title>Northern Coalsack Nebula</title>
    <link>https://www.nasa.gov/image-detail/coalsack/</link>
    <description>A dark nebula in Cygnus.</description>
    <enclosure url="https://www.nasa.gov/wp-content/uploads/2026/12/coalsack.png" length="1" type="image/png" />
    <guid isPermaLink="false">https://www.nasa.gov/image-detail/coalsack/</guid>
    <pubDate>Thu, 17 Dec 2026 17:15 GMT</pubDate>
  </item>
  <item>
    <title>Space Station Festivities</title>
    <link>https://www.nasa.gov/image-detail/iss075e0311075/</link>
    <description>Four Expedition 75 flight engineers pose aboard the station&#039;s Unity module.</description>
    <enclosure url="https://www.nasa.gov/wp-content/uploads/2026/12/iss075e0311075orig.jpg" length="2079486" type="image/jpeg" />
    <guid isPermaLink="false">https://www.nasa.gov/image-detail/iss075e0311075/</guid>
    <pubDate>Fri, 18 Dec 2026 17:10 GMT</pubDate>
  </item>
  <item>
    <title>No image</title>
    <pubDate>Wed, 16 Dec 2026 17:00 GMT</pubDate>
  </item>
  <item>
    <title>Late-night post</title>
    <link>https://www.nasa.gov/image-detail/late/</link>
    <description>Published at 01:30 GMT, still the previous day in New York.</description>
    <enclosure url="https://www.nasa.gov/wp-content/uploads/2026/12/late.jpg" length="1" type="image/jpeg" />
    <pubDate>Tue, 15 Dec 2026 01:30 GMT</pubDate>
  </item>
</channel>
</rss>`

describe('parseImageOfTheDayFeed', () => {
  const images = parseImageOfTheDayFeed(FEED_XML)

  it('returns the items with an image, newest first', () => {
    expect(images.map((image) => image.title)).toEqual([
      'Space Station Festivities',
      'Northern Coalsack Nebula',
      'Late-night post',
    ])
  })

  it('maps an item to an ImageOfTheDay', () => {
    expect(images[0]).toEqual({
      id: 'https://www.nasa.gov/image-detail/iss075e0311075/',
      title: 'Space Station Festivities',
      description: "Four Expedition 75 flight engineers pose aboard the station's Unity module.",
      date: '2026-12-18',
      imageUrl: 'https://www.nasa.gov/wp-content/uploads/2026/12/iss075e0311075orig.jpg?w=1200',
      fullImageUrl: 'https://www.nasa.gov/wp-content/uploads/2026/12/iss075e0311075orig.jpg',
      pageUrl: 'https://www.nasa.gov/image-detail/iss075e0311075/',
    })
  })

  it('dates items on US Eastern time', () => {
    expect(images[2].date).toBe('2026-12-14')
  })

  it('throws on a response that is not XML', () => {
    expect(() => parseImageOfTheDayFeed('<html><body>oops')).toThrow(/XML/)
  })
})

describe('findImageForDate', () => {
  const images = parseImageOfTheDayFeed(FEED_XML)

  it('returns the image published that day', () => {
    expect(findImageForDate(images, '2026-12-17')?.title).toBe('Northern Coalsack Nebula')
  })

  it('falls back to the latest earlier image on a day without one', () => {
    expect(findImageForDate(images, '2026-12-20')?.title).toBe('Space Station Festivities')
    expect(findImageForDate(images, '2026-12-16')?.title).toBe('Late-night post')
  })

  it('returns undefined before the oldest image', () => {
    expect(findImageForDate(images, '2026-12-01')).toBeUndefined()
  })
})

describe('resizedImageUrl', () => {
  it('adds a width to nasa.gov uploads', () => {
    expect(resizedImageUrl('https://www.nasa.gov/wp-content/uploads/a.jpg', 800)).toBe(
      'https://www.nasa.gov/wp-content/uploads/a.jpg?w=800',
    )
  })

  it('leaves other hosts alone', () => {
    expect(resizedImageUrl('https://example.com/a.jpg', 800)).toBe('https://example.com/a.jpg')
  })
})

describe('fetchImagesOfTheDay', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('fetches and parses the feed', async () => {
    const mockFetch = vi.fn().mockResolvedValue({ ok: true, text: () => Promise.resolve(FEED_XML) })
    vi.stubGlobal('fetch', mockFetch)

    const images = await fetchImagesOfTheDay()

    expect((mockFetch.mock.calls[0][0] as URL).href).toBe('https://www.nasa.gov/feeds/iotd-feed/')
    expect(images).toHaveLength(3)
  })

  it('rejects with the HTTP status on a failed response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 503, statusText: 'Service Unavailable' }),
    )

    await expect(fetchImagesOfTheDay()).rejects.toMatchObject({ status: 503 })
  })
})
