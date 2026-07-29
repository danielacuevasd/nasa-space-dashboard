import { afterEach, describe, expect, it, vi } from 'vitest'
import { NasaApiError, fetchFromNasa } from './api'

describe('fetchFromNasa', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('returns parsed JSON on a successful response', async () => {
    vi.stubEnv('VITE_NASA_API_KEY', 'test-key')
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ title: 'A Nice Nebula' }),
    })
    vi.stubGlobal('fetch', mockFetch)

    const result = await fetchFromNasa<{ title: string }>('/planetary/apod')

    expect(result).toEqual({ title: 'A Nice Nebula' })
  })

  it('includes the api_key and extra params in the request URL', async () => {
    vi.stubEnv('VITE_NASA_API_KEY', 'test-key')
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({}),
    })
    vi.stubGlobal('fetch', mockFetch)

    await fetchFromNasa('/planetary/apod', { date: '2024-06-01' })

    const requestedUrl = mockFetch.mock.calls[0][0] as URL
    expect(requestedUrl.searchParams.get('api_key')).toBe('test-key')
    expect(requestedUrl.searchParams.get('date')).toBe('2024-06-01')
  })

  it('throws a NasaApiError with the response status on a non-ok response', async () => {
    vi.stubEnv('VITE_NASA_API_KEY', 'test-key')
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      statusText: 'Not Found',
    })
    vi.stubGlobal('fetch', mockFetch)

    await expect(fetchFromNasa('/planetary/apod')).rejects.toMatchObject({
      status: 404,
    })
    await expect(fetchFromNasa('/planetary/apod')).rejects.toBeInstanceOf(NasaApiError)
  })

  it('throws a NasaApiError with status 0 when the network request fails', async () => {
    vi.stubEnv('VITE_NASA_API_KEY', 'test-key')
    const mockFetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
    vi.stubGlobal('fetch', mockFetch)

    await expect(fetchFromNasa('/planetary/apod')).rejects.toMatchObject({ status: 0 })
  })

  it('throws a plain Error when the API key is missing', async () => {
    vi.stubEnv('VITE_NASA_API_KEY', '')

    await expect(fetchFromNasa('/planetary/apod')).rejects.toThrow(/VITE_NASA_API_KEY/)
  })
})
