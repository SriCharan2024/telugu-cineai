import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Film, Menu, X, Search, Heart, BarChart2, GitCompare, Smile, HelpCircle } from 'lucide-react'
import './Navbar.css'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark')
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  const isActive = (p) => location.pathname === p
  const handleSearch = (e) => {
    e.preventDefault()
    if (q.trim()) { navigate(`/search?q=${encodeURIComponent(q.trim())}`); setQ(''); setOpen(false) }
  }

  const watchlist = JSON.parse(localStorage.getItem('watchlist') || '[]')

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container nav-inner">
        <Link to="/" className="nav-logo">
          <Film size={20} />
          <span>Telugu <em>CineAI</em></span>
        </Link>

        <div className={`nav-links ${open ? 'open' : ''}`}>
          <Link to="/" className={isActive('/') ? 'active' : ''} onClick={() => setOpen(false)}>Home</Link>
          <Link to="/browse" className={isActive('/browse') ? 'active' : ''} onClick={() => setOpen(false)}>Browse</Link>
          <Link to="/people" className={isActive('/people') ? 'active' : ''} onClick={() => setOpen(false)}>Stars</Link>
          <Link to="/mood" className={isActive('/mood') ? 'active' : ''} onClick={() => setOpen(false)}>
            <Smile size={14} /> Mood
          </Link>
          <Link to="/compare" className={isActive('/compare') ? 'active' : ''} onClick={() => setOpen(false)}>
            <GitCompare size={14} /> Compare
          </Link>
          <Link to="/stats" className={isActive('/stats') ? 'active' : ''} onClick={() => setOpen(false)}>
            <BarChart2 size={14} /> Stats
          </Link>
          <Link to="/quiz" className={isActive('/quiz') ? 'active' : ''} onClick={() => setOpen(false)}>
            <HelpCircle size={14} /> Quiz
          </Link>
          <Link to="/watchlist" className={`nav-watchlist ${isActive('/watchlist') ? 'active' : ''}`} onClick={() => setOpen(false)}>
            <Heart size={14} fill={watchlist.length ? 'currentColor' : 'none'} />
            Watchlist {watchlist.length > 0 && <span className="nav-wl-count">{watchlist.length}</span>}
          </Link>
        </div>

        <div className="nav-right">
          <form className="nav-search" onSubmit={handleSearch}>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search…" />
            <button type="submit"><Search size={14} /></button>
          </form>
          <button className="theme-toggle" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} title="Toggle theme">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button className="nav-burger" onClick={() => setOpen(!open)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </nav>
  )
}
