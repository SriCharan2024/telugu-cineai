import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Users, Star, Film, Award } from 'lucide-react'
import { getHeroes, getHeroines, getDirectors, getByHero, getByHeroine, getByDirector } from '../utils/api.js'
import MovieGrid from '../components/MovieGrid.jsx'
import './PeoplePage.css'

const TABS = [
  { id: 'hero', label: 'Heroes', icon: Star },
  { id: 'heroine', label: 'Heroines', icon: Film },
  { id: 'director', label: 'Directors', icon: Award },
]

export default function PeoplePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [tab, setTab] = useState(searchParams.get('type') || 'hero')
  const [selected, setSelected] = useState(searchParams.get('name') || null)

  useEffect(() => {
    const name = searchParams.get('name')
    const type = searchParams.get('type')
    if (name) setSelected(name)
    if (type) setTab(type)
  }, [searchParams])

  const { data: heroesData } = useQuery({ queryKey: ['heroes'], queryFn: getHeroes })
  const { data: heroinesData } = useQuery({ queryKey: ['heroines'], queryFn: getHeroines })
  const { data: directorsData } = useQuery({ queryKey: ['directors'], queryFn: getDirectors })

  const people = tab === 'hero' ? (heroesData?.heroes || [])
    : tab === 'heroine' ? (heroinesData?.heroines || [])
    : (directorsData?.directors || [])

  const fetcher = tab === 'hero' ? getByHero : tab === 'heroine' ? getByHeroine : getByDirector

  const { data: moviesData, isLoading: moviesLoading } = useQuery({
    queryKey: ['people_movies', tab, selected],
    queryFn: () => fetcher(selected),
    enabled: !!selected
  })

  const handleSelect = (name) => {
    setSelected(name)
    setSearchParams({ type: tab, name })
  }

  return (
    <div className="people-page">
      <div className="people-header">
        <div className="container">
          <div className="people-header-inner">
            <Users size={28} className="people-header-icon" />
            <div>
              <h1 className="people-title">Telugu <span>Stars & Directors</span></h1>
              <p className="people-sub">Browse movies by your favourite Tollywood personalities</p>
            </div>
          </div>
          <div className="people-tabs">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button key={id} className={`people-tab ${tab === id ? 'active' : ''}`}
                onClick={() => { setTab(id); setSelected(null) }}>
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container people-body">
        <div className="people-grid">
          {people.map((name) => (
            <button
              key={name}
              className={`person-chip ${selected === name ? 'active' : ''}`}
              onClick={() => handleSelect(name)}
            >
              <span className="person-avatar">{name[0]}</span>
              <span className="person-name">{name}</span>
            </button>
          ))}
        </div>

        {selected && (
          <div className="people-results">
            <div className="people-results-header">
              <h2 className="section-title">
                {tab === 'director' ? 'Films by' : 'Movies with'} <span>{selected}</span>
              </h2>
              <span className="ml-badge">🤖 ML Filtered</span>
            </div>
            {moviesLoading ? (
              <MovieGrid loading count={12} />
            ) : moviesData?.results?.length > 0 ? (
              <MovieGrid movies={moviesData.results} />
            ) : (
              <div className="people-empty">
                <p>No movies found for <strong>{selected}</strong> in our Telugu database.</p>
              </div>
            )}
          </div>
        )}

        {!selected && (
          <div className="people-prompt">
            <div className="people-prompt-icon">
              {tab === 'hero' ? '⭐' : tab === 'heroine' ? '🌟' : '🎬'}
            </div>
            <h3>Select a {tab === 'director' ? 'Director' : tab === 'hero' ? 'Hero' : 'Heroine'}</h3>
            <p>Click on any name above to see their Telugu movies</p>
          </div>
        )}
      </div>
    </div>
  )
}
