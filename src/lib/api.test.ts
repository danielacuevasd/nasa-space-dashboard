import { afterEach, describe, expect, it, vi } from 'vitest'
import { NasaApiError, fetchJson, fetchText, isServerError } from './api'

const url = new URL('https://example.test/feed')

describe('fetchJson', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns parsed JSON on a successful response', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ title: 'A Nice Nebula' }),
    })
    vi.stubGlobal('fetch', mockFetch)

    const result = await fetchJson<{ title: string }>(url)

    expect(result).toEqual({ title: 'A Nice Nebula' })
    expect(mockFetch).toHaveBeenCalledWith(url)
  })

  it('throws a NasaApiError with the response status on a non-ok response', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      statusText: 'Not Found',
    })
    vi.stubGlobal('fetch', mockFetch)

    await expect(fetchJson(url)).rejects.toMatchObject({ status: 404 })
    await expect(fetchJson(url)).rejects.toBeInstanceOf(NasaApiError)
  })

  it('throws a NasaApiError with status 0 when the network request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(fetchJson(url)).rejects.toMatchObject({ status: 0 })
  })
})

describe('fetchText', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns the response body as text', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, text: () => Promise.resolve('<rss />') }),
    )

    await expect(fetchText(url)).resolves.toBe('<rss />')
  })
})

describe('isServerError', () => {
  it('is true only for NasaApiError with a 5xx status', () => {
    expect(isServerError(new NasaApiError(503, 'down'))).toBe(true)
    expect(isServerError(new NasaApiError(429, 'slow down'))).toBe(false)
    expect(isServerError(new Error('boom'))).toBe(false)
  })
})
