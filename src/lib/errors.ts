import { NasaApiError } from './api'

export function describeError(error: unknown): string {
  if (error instanceof NasaApiError) {
    if (error.status === 429) {
      return 'Demasiadas solicitudes a la API de NASA. Esperá un momento y volvé a intentar.'
    }
    if (error.status === 0) {
      return 'No se pudo conectar con la API de NASA. Revisá tu conexión a internet.'
    }
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'Error desconocido'
}
