/**
 * Server-side proxy for the NASA NeoWs feed. It keeps the API key on the
 * server (Vercel function in production, Vite middleware in development)
 * and only forwards the date range the dashboard needs.
 */

const NEOWS_FEED_URL = 'https://api.nasa.gov/neo/rest/v1/feed'
const MAX_RANGE_DAYS = 7
const DAY_MS = 24 * 60 * 60 * 1000
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

/** Successful feeds are shared through the CDN for an hour, then revalidated. */
export const SUCCESS_CACHE_CONTROL =
  'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400'

function parseDate(value: string | null): number | null {
  if (!value || !DATE_PATTERN.test(value)) return null
  const time = Date.parse(`${value}T00:00:00Z`)
  if (Number.isNaN(time)) return null
  // Reject dates that Date.parse rolls over, such as 2026-02-31.
  return new Date(time).toISOString().startsWith(value) ? time : null
}

function jsonResponse(status: number, body: unknown, cacheControl = 'no-store'): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cacheControl },
  })
}

export async function handleNeoWsRequest(
  requestUrl: URL,
  apiKey: string | undefined,
  fetchImpl: typeof fetch = fetch,
): Promise<Response> {
  const startDate = requestUrl.searchParams.get('start_date')
  const endDate = requestUrl.searchParams.get('end_date')
  const start = parseDate(startDate)
  const end = parseDate(endDate)

  if (start === null || end === null) {
    return jsonResponse(400, { error: 'start_date y end_date deben tener formato YYYY-MM-DD' })
  }
  if (end < start || end - start > MAX_RANGE_DAYS * DAY_MS) {
    return jsonResponse(400, { error: `El rango debe ser de 0 a ${MAX_RANGE_DAYS} días` })
  }
  if (!apiKey) {
    console.error('[neows] Falta la variable de entorno NASA_API_KEY')
    return jsonResponse(500, { error: 'El servidor no tiene configurada la API key de NASA' })
  }

  const upstreamUrl = new URL(NEOWS_FEED_URL)
  upstreamUrl.searchParams.set('start_date', startDate!)
  upstreamUrl.searchParams.set('end_date', endDate!)
  upstreamUrl.searchParams.set('api_key', apiKey)

  let upstream: Response
  try {
    upstream = await fetchImpl(upstreamUrl)
  } catch {
    return jsonResponse(502, { error: 'No se pudo conectar con la API de NASA' })
  }

  if (!upstream.ok) {
    return jsonResponse(upstream.status, { error: `NASA respondió ${upstream.status}` })
  }

  // NASA echoes the key back inside every `links` URL; never send it to the client.
  const body = (await upstream.text()).replaceAll(apiKey, 'REDACTED')

  return new Response(body, {
    status: 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': SUCCESS_CACHE_CONTROL,
    },
  })
}
