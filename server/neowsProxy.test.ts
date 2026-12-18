import { describe, expect, it, vi } from 'vitest'
import { SUCCESS_CACHE_CONTROL, handleNeoWsRequest } from './neowsProxy.js'

function requestUrl(params: Record<string, string>): URL {
  const url = new URL('http://localhost/api/neows')
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value)
  return url
}

const validRange = { start_date: '2026-12-18', end_date: '2026-12-25' }

describe('handleNeoWsRequest', () => {
  it('forwards the date range with the API key and caches the response', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response('{"element_count":3}'))

    const response = await handleNeoWsRequest(requestUrl(validRange), 'secret', fetchImpl)

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ element_count: 3 })
    expect(response.headers.get('cache-control')).toBe(SUCCESS_CACHE_CONTROL)
    const upstream = fetchImpl.mock.calls[0][0] as URL
    expect(upstream.origin + upstream.pathname).toBe('https://api.nasa.gov/neo/rest/v1/feed')
    expect(upstream.searchParams.get('start_date')).toBe('2026-12-18')
    expect(upstream.searchParams.get('end_date')).toBe('2026-12-25')
    expect(upstream.searchParams.get('api_key')).toBe('secret')
  })

  it('redacts the API key that NASA echoes back in the links', async () => {
    const upstreamBody = JSON.stringify({
      links: { self: 'http://api.nasa.gov/neo/rest/v1/feed?start_date=x&api_key=secret' },
      near_earth_objects: { x: [{ links: { self: 'http://api.nasa.gov/neo/1?api_key=secret' } }] },
    })
    const fetchImpl = vi.fn().mockResolvedValue(new Response(upstreamBody))

    const response = await handleNeoWsRequest(requestUrl(validRange), 'secret', fetchImpl)

    const text = await response.text()
    expect(text).not.toContain('secret')
    expect(text).toContain('api_key=REDACTED')
  })

  it('ignores extra query parameters instead of forwarding them', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response('{}'))

    await handleNeoWsRequest(requestUrl({ ...validRange, api_key: 'other' }), 'secret', fetchImpl)

    const upstream = fetchImpl.mock.calls[0][0] as URL
    expect(upstream.searchParams.getAll('api_key')).toEqual(['secret'])
  })

  it.each([
    ['missing dates', {}],
    ['malformed date', { start_date: '18-12-2026', end_date: '2026-12-25' }],
    ['impossible date', { start_date: '2026-02-31', end_date: '2026-03-02' }],
    ['end before start', { start_date: '2026-12-25', end_date: '2026-12-18' }],
    ['range over 7 days', { start_date: '2026-12-01', end_date: '2026-12-09' }],
  ])('rejects %s with 400 without calling NASA', async (_, params) => {
    const fetchImpl = vi.fn()

    const response = await handleNeoWsRequest(requestUrl(params), 'secret', fetchImpl)

    expect(response.status).toBe(400)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('returns 500 when the API key is not configured', async () => {
    const fetchImpl = vi.fn()
    vi.spyOn(console, 'error').mockImplementation(() => {})

    const response = await handleNeoWsRequest(requestUrl(validRange), undefined, fetchImpl)

    expect(response.status).toBe(500)
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('passes NASA error statuses through without caching them', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response('slow down', { status: 429 }))

    const response = await handleNeoWsRequest(requestUrl(validRange), 'secret', fetchImpl)

    expect(response.status).toBe(429)
    expect(response.headers.get('cache-control')).toBe('no-store')
  })

  it('returns 502 when NASA cannot be reached', async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new TypeError('fetch failed'))

    const response = await handleNeoWsRequest(requestUrl(validRange), 'secret', fetchImpl)

    expect(response.status).toBe(502)
  })
})
