import { useQuery } from '@tanstack/react-query'
import HeroBanner from '../components/HeroBanner.jsx'
import MovieRow from '../components/MovieRow.jsx'
import MLInfoCard from '../components/MLInfoCard.jsx'
import { getTrending, getTopRated, getLatest } from '../utils/api.js'
import { Link } from 'react-router-dom'
import { Smile, GitCompare, BarChart2, HelpCircle, Heart } from 'lucide-react'
import './Home.css'

const QUICK_LINKS = [
  { to: '/mood', icon: Smile, label: 'Mood Picks', color: 'var(--gold)', desc: 'Find movies by mood' },
  { to: '/compare', icon: GitCompare, label: 'Compare', color: 'var(--telugu-orange)', desc: 'Compare two movies' },
  { to: '/stats', icon: BarChart2, label: 'Statistics', color: 'var(--green)', desc: 'Cinema data insights' },
  { to: '/quiz', icon: HelpCircle, label: 'Quiz', color: '#7c3aed', desc: 'Test your knowledge' },
  { to: '/watchlist', icon: Heart, label: 'Watchlist', color: 'var(--red)', desc: 'Your saved movies' },
]

export default function Home() {
  const { data: trending, isLoading: tl } = useQuery({ queryKey: ['trending'], queryFn: getTrending })
  const { data: topRated, isLoading: rl } = useQuery({ queryKey: ['top_rated'], queryFn: getTopRated })
  const { data: latest, isLoading: ll } = useQuery({ queryKey: ['latest'], queryFn: getLatest })

  return (
    <div className="home-page">
      <HeroBanner movies={trending?.results || []} />
      <div className="home-sections">
        <div className="container">
          <MLInfoCard />
          <div className="quick-links">
            {QUICK_LINKS.map(({ to, icon: Icon, label, color, desc }) => (
              <Link key={to} to={to} className="quick-link" style={{ '--ql-color': color }}>
                <Icon size={22} color={color} />
                <span className="ql-label">{label}</span>
                <span className="ql-desc">{desc}</span>
              </Link>
            ))}
          </div>
        </div>
        <MovieRow title="Trending Telugu Movies" accent="Trending" movies={trending?.results || []} loading={tl} badge="ML Powered" />
        <MovieRow title="Top Rated Tollywood" accent="Top Rated" movies={topRated?.results || []} loading={rl} />
        <MovieRow title="Latest Releases" accent="Latest" movies={latest?.results || []} loading={ll} />
      </div>
    </div>
  )
}
