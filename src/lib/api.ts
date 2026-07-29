const NASA_API_BASE_URL = 'https://api.nasa.gov'

export class NasaApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'NasaApiError'
    this.status = status
  }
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

export async function fetchFromNasa<T>(
  path: string,
  params: Record<string, string> = {},
): Promise<T> {
  const url = new URL(path, NASA_API_BASE_URL)
  url.searchParams.set('api_key', getApiKey())
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value)
  }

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

  return response.json()
}
