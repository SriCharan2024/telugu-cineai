import { useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import MovieCard from './MovieCard.jsx'
import './MovieRow.css'

export default function MovieRow({ title, accent, movies = [], loading = false, badge }) {
  const ref = useRef(null)
  const scroll = (d) => ref.current?.scrollBy({ left: d * 850, behavior: 'smooth' })

  const titleParts = accent && title.includes(accent)
    ? [title.split(accent)[0], accent, title.split(accent)[1]]
    : [title, '', '']

  return (
    <section className="mrow">
      <div className="container">
        <div className="mrow-header">
          <div className="mrow-header-left">
            <h2 className="section-title">
              {titleParts[0]}<span>{titleParts[1]}</span>{titleParts[2]}
            </h2>
            {badge && <span className="ml-badge">🤖 {badge}</span>}
          </div>
          <div className="mrow-nav">
            <button onClick={() => scroll(-1)}><ChevronLeft size={17} /></button>
            <button onClick={() => scroll(1)}><ChevronRight size={17} /></button>
          </div>
        </div>
      </div>
      <div className="mrow-wrap">
        <div className="mrow-scroll" ref={ref}>
          <div style={{ flexShrink: 0, width: 8 }} />
          {loading
            ? Array.from({ length: 10 }).map((_, i) => <div key={i} className="mrow-skeleton skeleton" />)
            : movies.map((m, i) => <MovieCard key={m.id} movie={m} index={i} />)
          }
          <div style={{ flexShrink: 0, width: 8 }} />
        </div>
      </div>
    </section>
  )
}
