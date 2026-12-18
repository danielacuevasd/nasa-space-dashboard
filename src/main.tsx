import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { NasaApiError, isServerError } from './lib/api'
import './styles/global.css'
import App from './App.tsx'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        const isClientError =
          error instanceof NasaApiError && error.status >= 400 && error.status < 500
        if (isClientError) return false
        // A failing NASA upstream can take ~20 s to answer, so retry server errors only once.
        if (isServerError(error)) return failureCount < 1
        return failureCount < 2
      },
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
)
