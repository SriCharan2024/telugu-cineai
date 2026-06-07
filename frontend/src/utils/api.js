import axios from 'axios'
const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'
const api = axios.create({ baseURL: API, timeout: 30000 })

export const getMovies = (sort='popularity', page=1) => api.get(`/movies?sort=${sort}&page=${page}`).then(r=>r.data)
export const getTrending = () => api.get('/movies/trending').then(r=>r.data)
export const getTopRated = () => api.get('/movies/top_rated').then(r=>r.data)
export const getLatest = () => api.get('/movies/latest').then(r=>r.data)
export const searchMovies = (q) => api.get(`/movies/search?q=${encodeURIComponent(q)}`).then(r=>r.data)
export const getMovie = (id) => api.get(`/movies/${id}`).then(r=>r.data)
export const getRecommendations = (id) => api.get(`/movies/${id}/recommendations`).then(r=>r.data)
export const getByHero = (name) => api.get(`/hero/${encodeURIComponent(name)}`).then(r=>r.data)
export const getByHeroine = (name) => api.get(`/heroine/${encodeURIComponent(name)}`).then(r=>r.data)
export const getByDirector = (name) => api.get(`/director/${encodeURIComponent(name)}`).then(r=>r.data)
export const getByGenre = (genre) => api.get(`/genre/${encodeURIComponent(genre)}`).then(r=>r.data)
export const getHeroes = () => api.get('/people/heroes').then(r=>r.data)
export const getHeroines = () => api.get('/people/heroines').then(r=>r.data)
export const getDirectors = () => api.get('/people/directors').then(r=>r.data)
export const getGenres = () => api.get('/genres').then(r=>r.data)
export const getMLInfo = () => api.get('/ml/info').then(r=>r.data)
export default api
