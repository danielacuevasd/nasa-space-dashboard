const NASA_API_BASE_URL = 'https://api.nasa.gov'

export class NasaApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'NasaApiError'
    this.status = status
  }
}

export function isServerError(error: unknown): boolean {
  return error instanceof NasaApiError && error.status >= 500
}

function getApiKey(): string {
  const apiKey = import.meta.env.VITE_NASA_API_KEY
  if (!apiKey) {
    throw new Error(
      'Falta configurar VITE_NASA_API_KEY. Creá un archivo .env con tu API key de https://api.nasa.gov (ver .env.example).',
    )
  }
  return apiKey
}

/** GET a resource, mapping network and HTTP failures to NasaApiError. */
async function request(url: URL): Promise<Response> {
  let response: Response
  try {
    response = await fetch(url)
  } catch {
    throw new NasaApiError(0, 'No se pudo conectar con la API de NASA')
  }

  if (!response.ok) {
    const reason = response.statusText || `código ${response.status}`
    throw new NasaApiError(response.status, `NASA API error: ${reason}`)
  }

  return response
}

export async function fetchJson<T>(url: URL): Promise<T> {
  return (await request(url)).json()
}

export async function fetchText(url: URL): Promise<string> {
  return (await request(url)).text()
}

export async function fetchFromNasa<T>(
  path: string,
  params: Record<string, string> = {},
): Promise<T> {
  const url = new URL(path, NASA_API_BASE_URL)
  url.searchParams.set('api_key', getApiKey())
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value)
  }
  return fetchJson<T>(url)
}
