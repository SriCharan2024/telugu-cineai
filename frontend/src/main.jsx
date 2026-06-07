import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App.jsx'
import { WatchlistProvider } from './context/WatchlistContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import './index.css'

const qc = new QueryClient({ defaultOptions: { queries: { staleTime: 1000*60*5, retry: 1 } } })

ReactDOM.createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={qc}>
    <ThemeProvider>
      <WatchlistProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </WatchlistProvider>
    </ThemeProvider>
  </QueryClientProvider>
)
