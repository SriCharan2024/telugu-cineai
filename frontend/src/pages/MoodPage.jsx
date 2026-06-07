import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Smile } from 'lucide-react'
import { getByGenre } from '../utils/api.js'
import MovieGrid from '../components/MovieGrid.jsx'
import './MoodPage.css'

const MOODS = [
  { id: 'happy', emoji: '😄', label: 'Happy & Fun', desc: 'Light-hearted comedies', genres: ['Comedy', 'Family'], color: '#f0a500' },
  { id: 'action', emoji: '💥', label: 'Action Packed', desc: 'High energy blockbusters', genres: ['Action'], color: '#e05252' },
  { id: 'romantic', emoji: '💕', label: 'Romantic', desc: 'Love stories & dramas', genres: ['Romance', 'Drama'], color: '#e91e8c' },
  { id: 'thrilling', emoji: '😰', label: 'Thrilling', desc: 'Edge-of-seat suspense', genres: ['Thriller', 'Horror'], color: '#7c3aed' },
  { id: 'emotional', emoji: '😢', label: 'Emotional', desc: 'Deep meaningful stories', genres: ['Drama', 'Social'], color: '#2196f3' },
  { id: 'fantasy', emoji: '🧙', label: 'Fantasy & Epic', desc: 'Mythological & fantasy', genres: ['Fantasy', 'Historical'], color: '#4caf7d' },
  { id: 'family', emoji: '👨‍👩‍👧', label: 'Family Time', desc: 'For the whole family', genres: ['Family', 'Comedy'], color: '#ff9800' },
  { id: 'adventure', emoji: '🗺️', label: 'Adventure', desc: 'Journey & exploration', genres: ['Action', 'Fantasy'], color: '#ff6b2b' },
]

export default function MoodPage() {
  const [selectedMood, setSelectedMood] = useState(null)
  const mood = MOODS.find(m => m.id === selectedMood)

  const { data, isLoading } = useQuery({
    queryKey: ['mood', selectedMood],
    queryFn: () => getByGenre(mood.genres[0]),
    enabled: !!selectedMood,
  })

  return (
    <div className="mood-page">
      <div className="page-header">
        <div className="container">
          <h1 className="page-title"><Smile size={26} /> What's Your <span>Mood?</span></h1>
          <p className="page-sub">Let our ML engine recommend the perfect Telugu movie for how you feel right now</p>
        </div>
      </div>

      <div className="container mood-body">
        <div className="mood-grid">
          {MOODS.map(m => (
            <button
              key={m.id}
              className={`mood-card ${selectedMood === m.id ? 'active' : ''}`}
              style={{ '--mood-color': m.color }}
              onClick={() => setSelectedMood(selectedMood === m.id ? null : m.id)}
            >
              <span className="mood-emoji">{m.emoji}</span>
              <span className="mood-label">{m.label}</span>
              <span className="mood-desc">{m.desc}</span>
            </button>
          ))}
        </div>

        {selectedMood && mood && (
          <div className="mood-results fade-up">
            <div className="mood-results-header">
              <h2 className="section-title">
                {mood.emoji} <span>{mood.label}</span> Movies
              </h2>
              <span className="ml-badge">🤖 ML Filtered by Mood</span>
            </div>
            <p className="mood-results-sub">
              Based on your <strong>{mood.label}</strong> mood, our ML recommends these Telugu films:
            </p>
            <MovieGrid movies={data?.results || []} loading={isLoading} />
          </div>
        )}

        {!selectedMood && (
          <div className="mood-prompt">
            <p>👆 Select a mood above to get personalized Telugu movie recommendations!</p>
          </div>
        )}
      </div>
    </div>
  )
}
