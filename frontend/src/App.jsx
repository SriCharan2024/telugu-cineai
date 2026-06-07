import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Home from './pages/Home.jsx'
import MovieDetail from './pages/MovieDetail.jsx'
import Browse from './pages/Browse.jsx'
import PeoplePage from './pages/PeoplePage.jsx'
import SearchPage from './pages/SearchPage.jsx'
import WatchlistPage from './pages/WatchlistPage.jsx'
import ComparePage from './pages/ComparePage.jsx'
import StatsPage from './pages/StatsPage.jsx'
import MoodPage from './pages/MoodPage.jsx'
import QuizPage from './pages/QuizPage.jsx'
import './App.css'

export default function App() {
  return (
    <div className="app">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/movie/:id" element={<MovieDetail />} />
          <Route path="/browse" element={<Browse />} />
          <Route path="/people" element={<PeoplePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/watchlist" element={<WatchlistPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="/mood" element={<MoodPage />} />
          <Route path="/quiz" element={<QuizPage />} />
        </Routes>
      </main>
    </div>
  )
}
