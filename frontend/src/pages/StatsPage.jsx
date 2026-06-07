import { useQuery } from '@tanstack/react-query'
import { BarChart2, Star, Film, TrendingUp, Award } from 'lucide-react'
import { getMovies, getTopRated } from '../utils/api.js'
import './StatsPage.css'

export default function StatsPage() {
  const { data: allData } = useQuery({ queryKey: ['movies', 'popularity', 1], queryFn: () => getMovies('popularity', 1) })
  const { data: topData } = useQuery({ queryKey: ['top_rated'], queryFn: getTopRated })

  const movies = allData?.results || []
  const topMovies = topData?.results || []

  const avgRating = movies.length ? (movies.reduce((s, m) => s + m.rating, 0) / movies.length).toFixed(1) : 0
  const totalVotes = movies.reduce((s, m) => s + m.votes, 0)

  const genreCount = {}
  movies.forEach(m => m.genres?.forEach(g => { genreCount[g] = (genreCount[g] || 0) + 1 }))
  const topGenres = Object.entries(genreCount).sort((a, b) => b[1] - a[1]).slice(0, 8)
  const maxGenre = topGenres[0]?.[1] || 1

  const yearCount = {}
  movies.forEach(m => { if (m.year) yearCount[m.year] = (yearCount[m.year] || 0) + 1 })
  const years = Object.entries(yearCount).sort((a, b) => a[0].localeCompare(b[0])).slice(-8)
  const maxYear = Math.max(...years.map(y => y[1])) || 1

  const directorCount = {}
  movies.forEach(m => { if (m.director) directorCount[m.director] = (directorCount[m.director] || 0) + 1 })
  const topDirectors = Object.entries(directorCount).sort((a, b) => b[1] - a[1]).slice(0, 5)

  const ratingBuckets = { '9-10': 0, '8-9': 0, '7-8': 0, '6-7': 0, '<6': 0 }
  movies.forEach(m => {
    if (m.rating >= 9) ratingBuckets['9-10']++
    else if (m.rating >= 8) ratingBuckets['8-9']++
    else if (m.rating >= 7) ratingBuckets['7-8']++
    else if (m.rating >= 6) ratingBuckets['6-7']++
    else ratingBuckets['<6']++
  })
  const maxBucket = Math.max(...Object.values(ratingBuckets)) || 1

  return (
    <div className="stats-page">
      <div className="page-header">
        <div className="container">
          <h1 className="page-title"><BarChart2 size={26} /> Telugu Cinema <span>Statistics</span></h1>
          <p className="page-sub">Data insights powered by ML analysis of {allData?.total || '120+'} Telugu movies</p>
        </div>
      </div>

      <div className="container stats-body">
        {/* KPI Cards */}
        <div className="stats-kpis">
          <div className="kpi-card">
            <Film size={28} color="var(--gold)" />
            <div className="kpi-val">{allData?.total || '120+'}</div>
            <div className="kpi-label">Movies Indexed</div>
          </div>
          <div className="kpi-card">
            <Star size={28} color="var(--gold)" />
            <div className="kpi-val">{avgRating}</div>
            <div className="kpi-label">Avg Rating</div>
          </div>
          <div className="kpi-card">
            <TrendingUp size={28} color="var(--telugu-orange)" />
            <div className="kpi-val">{(totalVotes / 1000000).toFixed(1)}M</div>
            <div className="kpi-label">Total Votes</div>
          </div>
          <div className="kpi-card">
            <Award size={28} color="var(--green)" />
            <div className="kpi-val">{topMovies[0]?.rating?.toFixed(1) || '—'}</div>
            <div className="kpi-label">Highest Rating</div>
          </div>
        </div>

        <div className="stats-grid">
          {/* Genre Chart */}
          <div className="stats-card">
            <h3 className="stats-card-title">🎭 Movies by Genre</h3>
            <div className="bar-chart">
              {topGenres.map(([genre, count]) => (
                <div key={genre} className="bar-row">
                  <span className="bar-label">{genre}</span>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${(count / maxGenre) * 100}%`, background: 'var(--gold)' }} />
                  </div>
                  <span className="bar-val">{count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Year Chart */}
          <div className="stats-card">
            <h3 className="stats-card-title">📅 Movies by Year</h3>
            <div className="year-chart">
              {years.map(([year, count]) => (
                <div key={year} className="year-col">
                  <div className="year-bar-wrap">
                    <div className="year-bar" style={{ height: `${(count / maxYear) * 100}%`, background: 'var(--telugu-orange)' }} />
                  </div>
                  <span className="year-label">{year}</span>
                  <span className="year-val">{count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Rating Distribution */}
          <div className="stats-card">
            <h3 className="stats-card-title">⭐ Rating Distribution</h3>
            <div className="bar-chart">
              {Object.entries(ratingBuckets).map(([bucket, count]) => (
                <div key={bucket} className="bar-row">
                  <span className="bar-label">{bucket}</span>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${(count / maxBucket) * 100}%`, background: count >= 3 ? 'var(--green)' : 'var(--red)' }} />
                  </div>
                  <span className="bar-val">{count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Top Directors */}
          <div className="stats-card">
            <h3 className="stats-card-title">🎬 Most Prolific Directors</h3>
            <div className="director-list">
              {topDirectors.map(([name, count], i) => (
                <div key={name} className="director-row">
                  <span className="director-rank">#{i + 1}</span>
                  <span className="director-name">{name}</span>
                  <span className="director-count">{count} films</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top 5 Movies */}
        <div className="stats-card stats-top5">
          <h3 className="stats-card-title">🏆 Top 5 Highest Rated Telugu Movies</h3>
          <div className="top5-list">
            {topMovies.slice(0, 5).map((m, i) => (
              <div key={m.id} className="top5-item">
                <span className="top5-rank">#{i + 1}</span>
                {m.poster && <img src={m.poster} alt={m.title} />}
                <div className="top5-info">
                  <h4>{m.title}</h4>
                  <p>{m.year} • {m.director}</p>
                </div>
                <div className="top5-rating">
                  <Star size={14} fill="var(--gold)" color="var(--gold)" />
                  {m.rating}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
