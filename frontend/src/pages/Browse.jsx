import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { LayoutGrid } from 'lucide-react'
import { getMovies, getByGenre, getGenres } from '../utils/api.js'
import MovieGrid from '../components/MovieGrid.jsx'
import './Browse.css'

const SORT_OPTIONS = [
  { value: 'popularity', label: 'Most Popular' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'year', label: 'Newest First' },
]

export default function Browse() {
  const [sort, setSort] = useState('popularity')
  const [genre, setGenre] = useState(null)
  const [page, setPage] = useState(1)
  const [minRating, setMinRating] = useState(0)

  const { data: genreData } = useQuery({ queryKey: ['genres'], queryFn: getGenres })
  const { data, isLoading } = useQuery({
    queryKey: genre ? ['genre', genre] : ['movies', sort, page],
    queryFn: genre ? () => getByGenre(genre) : () => getMovies(sort, page),
    keepPreviousData: true,
  })

  const movies = (data?.results || []).filter(m => m.rating >= minRating)

  return (
    <div className="browse-page">
      <div className="page-header">
        <div className="container browse-header-inner">
          <div>
            <div className="browse-title-row">
              <LayoutGrid size={26} color="var(--gold)" />
              <h1 className="browse-title">Browse <span>Tollywood</span></h1>
            </div>
            <p className="page-sub">All Telugu movies powered by ML recommendations</p>
          </div>
        </div>
      </div>

      <div className="container browse-body">
        <div className="browse-controls">
          <div className="browse-genres">
            <button className={`genre-btn ${!genre ? 'active' : ''}`} onClick={() => setGenre(null)}>All</button>
            {genreData?.genres?.map(g => (
              <button key={g} className={`genre-btn ${genre === g ? 'active' : ''}`} onClick={() => setGenre(g)}>{g}</button>
            ))}
          </div>
          <div className="browse-filters">
            {!genre && (
              <div className="sort-wrap">
                <label>Sort:</label>
                <select value={sort} onChange={e => { setSort(e.target.value); setPage(1) }} className="sort-select">
                  {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            )}
            <div className="rating-filter">
              <label>Min Rating: <strong style={{ color: 'var(--gold)' }}>{minRating > 0 ? `${minRating}+` : 'All'}</strong></label>
              <input type="range" min="0" max="9" step="0.5" value={minRating}
                onChange={e => setMinRating(parseFloat(e.target.value))}
                className="rating-slider" />
            </div>
          </div>
        </div>

        {genre && (
          <div className="browse-active-filter">
            <span>🎭 Genre: <strong>{genre}</strong></span>
            <button onClick={() => setGenre(null)}>✕ Clear</button>
          </div>
        )}

        <MovieGrid movies={movies} loading={isLoading} />

        {!genre && data?.total_pages > 1 && (
          <div className="browse-pagination">
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="pag-btn">← Prev</button>
            <span className="pag-info">Page {page} of {Math.min(data.total_pages, 10)}</span>
            <button disabled={page >= Math.min(data.total_pages, 10)} onClick={() => setPage(p => p + 1)} className="pag-btn">Next →</button>
          </div>
        )}
      </div>
    </div>
  )
}
