import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Search, X } from 'lucide-react'
import { searchMovies } from '../utils/api.js'
import MovieGrid from '../components/MovieGrid.jsx'
import './SearchPage.css'

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [input, setInput] = useState(searchParams.get('q') || '')
  const [query, setQuery] = useState(searchParams.get('q') || '')

  useEffect(() => {
    const q = searchParams.get('q') || ''
    setQuery(q); setInput(q)
  }, [searchParams])

  const { data, isLoading } = useQuery({
    queryKey: ['search', query],
    queryFn: () => searchMovies(query),
    enabled: query.trim().length > 0,
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (input.trim()) setSearchParams({ q: input.trim() })
  }

  const results = data?.results || []

  return (
    <div className="search-page">
      <div className="search-hero">
        <div className="container">
          <h1 className="search-title">Search <span>Telugu Cinema</span></h1>
          <p className="search-sub">Search by movie name, hero, heroine, or director</p>
          <form className="search-form" onSubmit={handleSubmit}>
            <div className="search-input-wrap">
              <Search size={19} className="search-icon-left" />
              <input
                className="search-input"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="e.g. Baahubali, Allu Arjun, Rajamouli…"
                autoFocus
              />
              {input && <button type="button" className="search-clear-btn" onClick={() => { setInput(''); setSearchParams({}) }}><X size={15} /></button>}
            </div>
            <button type="submit" className="btn-primary">Search</button>
          </form>
        </div>
      </div>

      <div className="container search-body">
        {query && !isLoading && (
          <div className="search-meta">
            <span>{results.length} Telugu movies found for "<strong>{query}</strong>"</span>
            {data?.method && <span className="ml-badge">🤖 {data.method === 'hybrid_search' ? 'Hybrid ML Search' : 'ML Search'}</span>}
          </div>
        )}
        {query && results.length === 0 && !isLoading && (
          <div className="search-empty">
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>🔍</div>
            <h3>No Telugu movies found</h3>
            <p>Try searching for a different name or title</p>
          </div>
        )}
        {!query && (
          <div className="search-empty">
            <div style={{ fontSize: '3.5rem', marginBottom: 12 }}>🎬</div>
            <h3>Search Tollywood</h3>
            <p>Find any Telugu movie, hero, heroine, or director</p>
          </div>
        )}
        <MovieGrid movies={results} loading={isLoading} count={12} />
      </div>
    </div>
  )
}
