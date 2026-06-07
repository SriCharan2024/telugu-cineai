import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Star, Calendar, Clock, ArrowLeft, Play, Users, Heart, GitCompare, Info } from 'lucide-react'
import { useState, useEffect } from 'react'
import { getMovie } from '../utils/api.js'
import MovieCard from '../components/MovieCard.jsx'
import './MovieDetail.css'

export default function MovieDetail() {
  const { id } = useParams()
  const [inWatchlist, setInWatchlist] = useState(false)

  const { data: movie, isLoading, error } = useQuery({
    queryKey: ['movie', id], queryFn: () => getMovie(parseInt(id)), enabled: !!id
  })

  useEffect(() => {
    if (!movie) return
    const wl = JSON.parse(localStorage.getItem('watchlist') || '[]')
    setInWatchlist(wl.some(m => m.id === movie.id))
  }, [movie])

  const toggleWatchlist = () => {
    const wl = JSON.parse(localStorage.getItem('watchlist') || '[]')
    let newWl
    if (inWatchlist) {
      newWl = wl.filter(m => m.id !== movie.id)
    } else {
      newWl = [...wl, { id: movie.id, title: movie.title, poster: movie.poster, rating: movie.rating, year: movie.year, genres: movie.genres }]
    }
    localStorage.setItem('watchlist', JSON.stringify(newWl))
    setInWatchlist(!inWatchlist)
    window.dispatchEvent(new Event('watchlist-updated'))
  }

  if (isLoading) return (
    <div className="detail-page">
      <div className="container detail-body" style={{ paddingTop: 40 }}>
        <div style={{ display: 'flex', gap: 40 }}>
          <div className="skeleton" style={{ width: 270, aspectRatio: '2/3', borderRadius: 16, flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div className="skeleton" style={{ height: 20, width: '40%', marginBottom: 16, borderRadius: 8 }} />
            <div className="skeleton" style={{ height: 48, width: '80%', marginBottom: 20, borderRadius: 8 }} />
            <div className="skeleton" style={{ height: 80, borderRadius: 8 }} />
          </div>
        </div>
      </div>
    </div>
  )

  if (error || !movie) return (
    <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
      <h2>Movie not found</h2>
      <Link to="/" className="btn-primary" style={{ marginTop: 16, display: 'inline-flex' }}>Go Home</Link>
    </div>
  )

  const rating = movie.rating || 0
  const ratingColor = rating >= 7.5 ? '#4caf7d' : rating >= 6 ? '#f0a500' : '#e05252'
  const trailer = movie.videos?.find(v => v.type === "Trailer" && v.site === "YouTube")
  const trailerUrl = trailer
    ? `https://www.youtube.com/watch?v=${trailer.key}`
    : `https://www.youtube.com/results?search_query=${encodeURIComponent(movie.title + " Telugu trailer official")}`

  return (
    <div className="detail-page">
      {movie.backdrop && (
        <div className="detail-backdrop" style={{ backgroundImage: `url(${movie.backdrop})` }}>
          <div className="detail-backdrop-overlay" />
        </div>
      )}

      <div className="container detail-body">
        <div className="detail-breadcrumb">
          <Link to="/" className="detail-back"><ArrowLeft size={15} /> Home</Link>
          <span>/</span>
          <span>{movie.title}</span>
        </div>

        <div className="detail-main">
          <div className="detail-left">
            {movie.poster
              ? <img src={movie.poster} alt={movie.title} className="detail-poster" />
              : <div className="detail-poster-empty">{movie.title?.[0]}</div>
            }
            <div className="detail-actions">
              <button className={`detail-wl-btn ${inWatchlist ? 'active' : ''}`} onClick={toggleWatchlist}>
                <Heart size={16} fill={inWatchlist ? 'currentColor' : 'none'} />
                {inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
              </button>
              <a className="detail-trailer-btn" href={trailerUrl} target="_blank" rel="noopener noreferrer">
                <Play size={15} fill="currentColor" /> Watch Trailer
              </a>
              <Link to={`/compare?movie=${movie.id}`} className="detail-compare-btn">
                <GitCompare size={15} /> Compare
              </Link>
            </div>
          </div>

          <div className="detail-right">
            <div className="detail-lang-row">
              <span className="detail-lang-badge">తెలుగు Telugu</span>
              <div className="detail-genres">
                {movie.genres?.map(g => <span key={g} className="tag">{g}</span>)}
              </div>
            </div>

            <h1 className="detail-title">{movie.title}</h1>

            <div className="detail-stats">
              <div className="detail-stat" style={{ color: ratingColor }}>
                <Star size={17} fill={ratingColor} />
                <span className="stat-val">{rating.toFixed(1)}</span>
                <span className="stat-label">/ 10</span>
              </div>
              <div className="detail-stat">
                <Users size={15} />
                <span className="stat-val">{(movie.votes || 0).toLocaleString()}</span>
                <span className="stat-label">votes</span>
              </div>
              {movie.year && <div className="detail-stat"><Calendar size={15} /><span className="stat-val">{movie.year}</span></div>}
              {movie.runtime > 0 && <div className="detail-stat"><Clock size={15} /><span className="stat-val">{movie.runtime}m</span></div>}
            </div>

            {movie.director && (
              <div className="detail-section">
                <h3 className="detail-section-label">Director</h3>
                <Link to={`/people?type=director&name=${encodeURIComponent(movie.director)}`} className="detail-person-link">
                  🎬 {movie.director}
                </Link>
              </div>
            )}

            {movie.cast?.length > 0 && (
              <div className="detail-section">
                <h3 className="detail-section-label">Cast</h3>
                <div className="detail-cast-list">
                  {movie.cast.slice(0, 8).map(c => (
                    <Link key={c} to={`/people?type=hero&name=${encodeURIComponent(c)}`} className="cast-chip">{c}</Link>
                  ))}
                </div>
              </div>
            )}

            {movie.overview && (
              <div className="detail-section">
                <h3 className="detail-section-label">Synopsis</h3>
                <p className="detail-overview">{movie.overview}</p>
              </div>
            )}
          </div>
        </div>

        {/* ML Recommendations with similarity */}
        {movie.recommendations?.length > 0 && (
          <div className="detail-recs">
            <div className="detail-recs-header">
              <h2 className="section-title">ML <span>Recommendations</span></h2>
              <span className="ml-badge">🤖 TF-IDF Cosine Similarity</span>
            </div>
            <div className="detail-recs-explain">
              <Info size={14} />
              These films were selected because they share similar <strong>director style</strong>, <strong>cast</strong>, <strong>genre</strong>, and <strong>story elements</strong> with <strong>{movie.title}</strong>.
            </div>
            <div className="detail-recs-grid">
              {movie.recommendations.map((m, i) => (
                <MovieCard key={m.id} movie={m} index={i} />
              ))}
            </div>
          </div>
        )}
      </div>


    </div>
  )
}
