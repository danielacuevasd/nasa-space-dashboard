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
