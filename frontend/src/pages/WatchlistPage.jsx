import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Trash2, Film } from 'lucide-react'
import MovieCard from '../components/MovieCard.jsx'
import './WatchlistPage.css'

export default function WatchlistPage() {
  const [watchlist, setWatchlist] = useState([])

  const load = () => setWatchlist(JSON.parse(localStorage.getItem('watchlist') || '[]'))

  useEffect(() => {
    load()
    window.addEventListener('watchlist-updated', load)
    return () => window.removeEventListener('watchlist-updated', load)
  }, [])

  const clear = () => { localStorage.setItem('watchlist', '[]'); setWatchlist([]) }
  const remove = (id) => {
    const newWl = watchlist.filter(m => m.id !== id)
    localStorage.setItem('watchlist', JSON.stringify(newWl))
    setWatchlist(newWl)
  }

  return (
    <div className="wl-page">
      <div className="page-header">
        <div className="container">
          <h1 className="page-title"><Heart size={26} fill="var(--red)" color="var(--red)" /> My <span>Watchlist</span></h1>
          <p className="page-sub">{watchlist.length} Telugu movies saved</p>
        </div>
      </div>
      <div className="container wl-body">
        {watchlist.length === 0 ? (
          <div className="wl-empty">
            <Film size={56} color="var(--text3)" />
            <h2>Your watchlist is empty</h2>
            <p>Click the ❤️ heart on any movie to save it here</p>
            <Link to="/" className="btn-primary" style={{ marginTop: 20 }}>Browse Movies</Link>
          </div>
        ) : (
          <>
            <div className="wl-controls">
              <span className="wl-count">{watchlist.length} movies saved</span>
              <button className="wl-clear-btn" onClick={clear}><Trash2 size={15} /> Clear All</button>
            </div>
            <div className="wl-grid">
              {watchlist.map((m, i) => (
                <div key={m.id} className="wl-item">
                  <MovieCard movie={m} index={i} />
                  <button className="wl-remove-btn" onClick={() => remove(m.id)}>✕ Remove</button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
