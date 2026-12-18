// Vercel Function: GET /api/neows?start_date=YYYY-MM-DD&end_date=YYYY-MM-DD
import { handleNeoWsRequest } from '../server/neowsProxy.js'

export function GET(request: Request): Promise<Response> {
  return handleNeoWsRequest(new URL(request.url), process.env.NASA_API_KEY)
}
