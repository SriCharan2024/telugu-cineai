import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Star, Play, Info, ChevronLeft, ChevronRight } from 'lucide-react'
import './HeroBanner.css'

export default function HeroBanner({ movies = [] }) {
  const [cur, setCur] = useState(0)
  const featured = movies.slice(0, 5)

  useEffect(() => {
    if (!featured.length) return
    const t = setInterval(() => setCur(c => (c + 1) % featured.length), 6000)
    return () => clearInterval(t)
  }, [featured.length])

  if (!featured.length) return <div className="hero-banner hero-loading" />

  const m = featured[cur]
  const ratingColor = (m.rating || 0) >= 7.5 ? '#4caf7d' : '#f0a500'

  return (
    <section className="hero-banner">
      {featured.map((mv, i) => (
        <div key={mv.id} className={`hero-slide ${i === cur ? 'active' : ''}`}
          style={{ backgroundImage: mv.backdrop ? `url(${mv.backdrop})` : 'none' }} />
      ))}
      <div className="hero-overlay" />
      <div className="hero-telugu-badge">🎬 Telugu Cinema</div>

      <div className="container hero-content">
        <div className="hero-meta-row">
          <span className="hero-lang-badge">తెలుగు</span>
          <div className="hero-rating-chip" style={{ color: ratingColor }}>
            <Star size={13} fill={ratingColor} />{m.rating?.toFixed(1)}
          </div>
          {m.year && <span className="hero-year">{m.year}</span>}
        </div>

        <h1 className="hero-title">{m.title}</h1>

        {m.director && (
          <p className="hero-director">🎬 Directed by <strong>{m.director}</strong></p>
        )}

        <div className="hero-cast-chips">
          {m.cast?.slice(0, 4).map(c => <span key={c} className="hero-cast-chip">{c}</span>)}
        </div>

        <p className="hero-overview">
          {m.overview?.slice(0, 180)}{m.overview?.length > 180 ? '…' : ''}
        </p>

        <div className="hero-actions">
          <Link to={`/movie/${m.id}`} className="btn-primary">
            <Play size={15} fill="currentColor" /> View Details
          </Link>
          <Link to={`/movie/${m.id}`} className="btn-outline">
            <Info size={15} /> ML Recommendations
          </Link>
        </div>
      </div>

      <div className="hero-dots">
        {featured.map((_, i) => (
          <button key={i} className={`hero-dot ${i === cur ? 'active' : ''}`} onClick={() => setCur(i)} />
        ))}
      </div>
      <button className="hero-arrow left" onClick={() => setCur(c => (c - 1 + featured.length) % featured.length)}>
        <ChevronLeft size={19} />
      </button>
      <button className="hero-arrow right" onClick={() => setCur(c => (c + 1) % featured.length)}>
        <ChevronRight size={19} />
      </button>
    </section>
  )
}
