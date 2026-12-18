import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { handleNeoWsRequest } from './server/neowsProxy.ts'

/**
 * Serves /api/neows during `vite dev` and `vite preview`, mirroring the
 * Vercel function in api/neows.ts so the API key never reaches the browser.
 */
function neowsProxy(apiKey: string | undefined): Plugin {
  const middleware: Connect.NextHandleFunction = (req, res, next) => {
    if (!req.url?.startsWith('/api/neows')) return next()
    const url = new URL(req.url, 'http://localhost')
    handleNeoWsRequest(url, apiKey)
      .then(async (response) => {
        res.statusCode = response.status
        response.headers.forEach((value, key) => res.setHeader(key, value))
        res.end(await response.text())
      })
      .catch(next)
  }

  return {
    name: 'neows-proxy',
    configureServer: (server) => void server.middlewares.use(middleware),
    configurePreviewServer: (server) => void server.middlewares.use(middleware),
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), neowsProxy(env.NASA_API_KEY)],
  }
})
