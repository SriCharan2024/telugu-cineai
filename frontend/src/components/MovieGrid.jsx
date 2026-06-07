import MovieCard from './MovieCard.jsx'
import './MovieGrid.css'

export default function MovieGrid({ movies = [], loading = false, count = 20 }) {
  return (
    <div className="mgrid">
      {loading
        ? Array.from({ length: count }).map((_, i) => <div key={i} className="mgrid-sk skeleton" />)
        : movies.map((m, i) => <MovieCard key={m.id} movie={m} index={i % 20} />)
      }
    </div>
  )
}
