import { Link } from 'react-router-dom'
import { Star, Calendar, Heart, Plus } from 'lucide-react'
import { useState, useEffect } from 'react'
import './MovieCard.css'

export default function MovieCard({ movie, index = 0, similarity = null, showCompare = false, onCompare }) {
  if (!movie) return null
  const rating = movie.rating || 0
  const ratingColor = rating >= 7.5 ? '#4caf7d' : rating >= 6 ? '#f0a500' : '#e05252'
  const [inWatchlist, setInWatchlist] = useState(false)

  useEffect(() => {
    const wl = JSON.parse(localStorage.getItem('watchlist') || '[]')
    setInWatchlist(wl.some(m => m.id === movie.id))
  }, [movie.id])

  const toggleWatchlist = (e) => {
    e.preventDefault()
    e.stopPropagation()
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

  return (
    <Link to={`/movie/${movie.id}`} className="mcard fade-up" style={{ animationDelay: `${index * 0.04}s` }}>
      <div className="mcard-poster">
        {movie.poster
          ? <img src={movie.poster} alt={movie.title} loading="lazy" />
          : <div className="mcard-noposter">{movie.title?.[0] || '?'}</div>
        }
        <div className="mcard-rating" style={{ color: ratingColor, borderColor: ratingColor }}>
          <Star size={10} fill={ratingColor} />{rating.toFixed(1)}
        </div>
        {similarity !== null && (
          <div className="mcard-similarity">{Math.round(similarity * 100)}% match</div>
        )}
        <button className={`mcard-wl-btn ${inWatchlist ? 'active' : ''}`} onClick={toggleWatchlist} title={inWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}>
          <Heart size={13} fill={inWatchlist ? 'currentColor' : 'none'} />
        </button>
        {showCompare && (
          <button className="mcard-compare-btn" onClick={(e) => { e.preventDefault(); e.stopPropagation(); onCompare && onCompare(movie) }} title="Compare">
            <Plus size={13} />
          </button>
        )}
        <div className="mcard-hover">
          <p className="mcard-overview">{movie.overview?.slice(0, 110)}{movie.overview?.length > 110 ? '…' : ''}</p>
          {movie.director && <p className="mcard-director">🎬 {movie.director}</p>}
          <div className="mcard-genres">
            {movie.genres?.slice(0, 2).map(g => <span key={g} className="tag">{g}</span>)}
          </div>
        </div>
      </div>
      <div className="mcard-info">
        <h3 className="mcard-title">{movie.title}</h3>
        <div className="mcard-meta"><Calendar size={11} />{movie.year || '—'}</div>
      </div>
    </Link>
  )
}
