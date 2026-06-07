import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { GitCompare, X, Star, Calendar, Clock, Users } from 'lucide-react'
import { getTrending, getMovie } from '../utils/api.js'
import './ComparePage.css'

export default function ComparePage() {
  const [movie1Id, setMovie1Id] = useState(null)
  const [movie2Id, setMovie2Id] = useState(null)
  const [search1, setSearch1] = useState('')
  const [search2, setSearch2] = useState('')

  const { data: trending } = useQuery({ queryKey: ['trending'], queryFn: getTrending })
  const { data: m1 } = useQuery({ queryKey: ['movie', movie1Id], queryFn: () => getMovie(movie1Id), enabled: !!movie1Id })
  const { data: m2 } = useQuery({ queryKey: ['movie', movie2Id], queryFn: () => getMovie(movie2Id), enabled: !!movie2Id })

  const movies = trending?.results || []
  const filtered1 = movies.filter(m => m.title.toLowerCase().includes(search1.toLowerCase()))
  const filtered2 = movies.filter(m => m.title.toLowerCase().includes(search2.toLowerCase()))

  const StatBar = ({ label, val1, val2, max = 10, color1 = 'var(--gold)', color2 = 'var(--telugu-orange)' }) => {
    const p1 = Math.min(100, (val1 / max) * 100)
    const p2 = Math.min(100, (val2 / max) * 100)
    const winner = val1 > val2 ? 1 : val2 > val1 ? 2 : 0
    return (
      <div className="compare-stat">
        <div className="compare-stat-label">{label}</div>
        <div className="compare-bars">
          <div className="compare-bar-wrap">
            <span className={`compare-val ${winner === 1 ? 'winner' : ''}`}>{val1}</span>
            <div className="compare-bar"><div style={{ width: `${p1}%`, background: color1 }} /></div>
          </div>
          <div className="compare-bar-wrap right">
            <div className="compare-bar"><div style={{ width: `${p2}%`, background: color2 }} /></div>
            <span className={`compare-val ${winner === 2 ? 'winner' : ''}`}>{val2}</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="compare-page">
      <div className="page-header">
        <div className="container">
          <h1 className="page-title"><GitCompare size={26} /> Compare <span>Movies</span></h1>
          <p className="page-sub">Select two Telugu movies to compare side by side</p>
        </div>
      </div>
      <div className="container compare-body">
        <div className="compare-selectors">
          {[{ id: movie1Id, set: setMovie1Id, search: search1, setSearch: setSearch1, filtered: filtered1, label: 'Movie 1', color: 'var(--gold)' },
            { id: movie2Id, set: setMovie2Id, search: search2, setSearch: setSearch2, filtered: filtered2, label: 'Movie 2', color: 'var(--telugu-orange)' }
          ].map(({ id, set, search, setSearch, filtered, label, color }) => (
            <div key={label} className="compare-selector">
              <div className="compare-selector-label" style={{ color }}>{label}</div>
              {!id ? (
                <div className="compare-search-wrap">
                  <input
                    className="compare-search-input"
                    placeholder="Search movie..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                  {search && (
                    <div className="compare-dropdown">
                      {filtered.slice(0, 6).map(m => (
                        <button key={m.id} className="compare-dropdown-item" onClick={() => { set(m.id); setSearch('') }}>
                          {m.poster && <img src={m.poster} alt={m.title} />}
                          <span>{m.title} ({m.year})</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="compare-selected-movie">
                  {id === movie1Id ? m1?.poster && <img src={m1.poster} alt="" /> : m2?.poster && <img src={m2.poster} alt="" />}
                  <div>
                    <p className="compare-movie-title">{id === movie1Id ? m1?.title : m2?.title}</p>
                    <button className="compare-remove-btn" onClick={() => set(null)}><X size={12} /> Change</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {m1 && m2 && (
          <div className="compare-results fade-up">
            <div className="compare-posters">
              <div className="compare-poster-card">
                <img src={m1.poster} alt={m1.title} />
                <h3>{m1.title}</h3>
                <p>{m1.year} • {m1.director}</p>
              </div>
              <div className="compare-vs">VS</div>
              <div className="compare-poster-card">
                <img src={m2.poster} alt={m2.title} />
                <h3>{m2.title}</h3>
                <p>{m2.year} • {m2.director}</p>
              </div>
            </div>

            <div className="compare-stats-section">
              <h2 className="section-title" style={{ marginBottom: 24 }}>Head to <span>Head</span></h2>
              <StatBar label="⭐ Rating" val1={m1.rating} val2={m2.rating} max={10} />
              <StatBar label="👥 Votes" val1={Math.round(m1.votes/1000)} val2={Math.round(m2.votes/1000)} max={Math.max(m1.votes, m2.votes)/1000} />
              <StatBar label="🔥 Popularity" val1={Math.round(m1.popularity)} val2={Math.round(m2.popularity)} max={Math.max(m1.popularity, m2.popularity)} />
              {m1.runtime > 0 && m2.runtime > 0 && <StatBar label="⏱ Runtime (min)" val1={m1.runtime} val2={m2.runtime} max={Math.max(m1.runtime, m2.runtime)} />}
            </div>

            <div className="compare-details-grid">
              {[m1, m2].map((m, i) => (
                <div key={m.id} className="compare-detail-card" style={{ borderColor: i === 0 ? 'rgba(240,165,0,0.3)' : 'rgba(255,107,43,0.3)' }}>
                  <h3 style={{ color: i === 0 ? 'var(--gold)' : 'var(--telugu-orange)' }}>{m.title}</h3>
                  <div className="compare-detail-row"><span>Director</span><strong>{m.director || '—'}</strong></div>
                  <div className="compare-detail-row"><span>Genres</span><strong>{m.genres?.join(', ') || '—'}</strong></div>
                  <div className="compare-detail-row"><span>Year</span><strong>{m.year}</strong></div>
                  <div className="compare-detail-row"><span>Runtime</span><strong>{m.runtime ? `${m.runtime} min` : '—'}</strong></div>
                  <p className="compare-overview">{m.overview?.slice(0, 150)}…</p>
                </div>
              ))}
            </div>

            <div className="compare-winner">
              <h2 className="section-title" style={{ marginBottom: 16 }}>🏆 <span>Verdict</span></h2>
              {m1.rating !== m2.rating ? (
                <div className="compare-winner-card">
                  <img src={m1.rating > m2.rating ? m1.poster : m2.poster} alt="" />
                  <div>
                    <p className="compare-winner-label">Higher Rated Film</p>
                    <h3>{m1.rating > m2.rating ? m1.title : m2.title}</h3>
                    <p>⭐ {Math.max(m1.rating, m2.rating).toFixed(1)} / 10</p>
                  </div>
                </div>
              ) : <p style={{ color: 'var(--text2)' }}>Both movies are equally rated! 🤝</p>}
            </div>
          </div>
        )}

        {(!m1 || !m2) && (
          <div className="compare-placeholder">
            <GitCompare size={60} color="var(--text3)" />
            <h3>Select two movies above to compare</h3>
            <p>Compare ratings, popularity, runtime and more!</p>
          </div>
        )}
      </div>
    </div>
  )
}
