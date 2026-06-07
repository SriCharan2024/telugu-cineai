from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import httpx
import os
import json
import math
from collections import defaultdict
from dotenv import load_dotenv
load_dotenv()

app = FastAPI(title="Telugu CineAI ML API", version="3.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

TMDB_API_KEY = os.getenv("TMDB_API_KEY", "")
TMDB_BASE = "https://api.themoviedb.org/3"

TELUGU_HEROES = [
    "Prabhas", "Allu Arjun", "Mahesh Babu", "Jr NTR", "Ram Charan",
    "Vijay Deverakonda", "Nani", "Ravi Teja", "Pawan Kalyan", "Chiranjeevi",
    "Rana Daggubati", "Siddharth", "Adivi Sesh", "Sharwanand", "Naveen Polishetty",
    "Nithiin", "Varun Tej", "Bellamkonda Srinivas", "Gopichand", "Manchu Vishnu",
    "Sudheer Babu", "Sushanth", "Aadi Saikumar", "Sundeep Kishan",
    "Sree Vishnu", "Raj Tarun", "Karthikeya", "Santosh Sobhan"
]

TELUGU_HEROINES = [
    "Samantha Ruth Prabhu", "Rashmika Mandanna", "Pooja Hegde", "Kajal Aggarwal",
    "Anushka Shetty", "Trisha Krishnan", "Tamannaah Bhatia", "Keerthy Suresh",
    "Nayanthara", "Shruti Haasan", "Regina Cassandra", "Rakul Preet Singh",
    "Sai Pallavi", "Nivetha Thomas", "Payal Rajput", "Nabha Natesh",
    "Catherine Tresa", "Mehreen Pirzada", "Ritu Varma", "Malavika Nair",
    "Krithi Shetty", "Sreeleela", "Divyansha Kaushik", "Anu Emmanuel",
    "Lavanya Tripathi", "Hebah Patel", "Pragya Jaiswal"
]

TELUGU_DIRECTORS = [
    "S. S. Rajamouli", "Trivikram Srinivas", "Sukumar", "Harish Shankar",
    "Boyapati Srinu", "Vamshi Paidipally", "Koratala Siva", "A. R. Murugadoss",
    "Sankalp Reddy", "Anil Ravipudi", "Gopichand Malineni", "Prashanth Varma",
    "Nag Ashwin", "Teja", "Puri Jagannadh", "Krishna Vamsi", "Chandoo Mondeti",
    "Maruthi", "Srikanth Odela", "Parasuram", "Venky Atluri", "Vivek Athreya"
]

TELUGU_GENRES = [
    "Action", "Drama", "Comedy", "Romance", "Thriller",
    "Family", "Fantasy", "Historical", "Social", "Horror"
]

PERSON_SEARCH_OVERRIDES = {
    "Jr NTR": "N.T. Rama Rao Jr.",
    "Chiranjeevi": "Chiranjeevi Konidela",
    "Pawan Kalyan": "Pawan Kalyan Konidela",
    "Varun Tej": "Varun Tej Konidela",
    "Bellamkonda Srinivas": "Bellamkonda Sreenivas",
    "Karthikeya": "Karthikeya Gummakonda",
    "S. S. Rajamouli": "S.S. Rajamouli",
    "Samantha Ruth Prabhu": "Samantha",
    "A. R. Murugadoss": "A.R. Murugadoss",
}

# ── ML ENGINE ──────────────────────────────────────────────────────────────

class TeluguMLRecommender:
    def __init__(self):
        self.movies = []
        self.tfidf_matrix = []
        self.movie_index = {}

    def build_feature_string(self, movie):
        parts = []
        parts.extend([movie.get("title", "").replace(" ", "_")] * 2)
        for word in movie.get("overview", "").lower().split():
            if len(word) > 4:
                parts.append(word)
        for person in movie.get("cast", []):
            parts.extend([person.replace(" ", "_")] * 3)
        director = movie.get("director", "")
        if director:
            parts.extend([director.replace(" ", "_")] * 4)
        for g in movie.get("genres", []):
            parts.extend([g.replace(" ", "_")] * 2)
        year = str(movie.get("year", ""))[:3]
        if year:
            parts.append(f"decade_{year}0s")
        return " ".join(parts)

    def compute_tfidf(self, docs):
        tokenized = [doc.lower().split() for doc in docs]
        N = len(tokenized)
        tf_list = []
        for tokens in tokenized:
            tf = defaultdict(float)
            for t in tokens:
                tf[t] += 1
            total = len(tokens) or 1
            tf_list.append({k: v / total for k, v in tf.items()})
        df = defaultdict(int)
        for tokens in tokenized:
            for t in set(tokens):
                df[t] += 1
        idf = {t: math.log((N + 1) / (df[t] + 1)) + 1 for t in df}
        return [{t: tf[t] * idf.get(t, 1) for t in tf} for tf in tf_list]

    def cosine_similarity(self, v1, v2):
        common = set(v1.keys()) & set(v2.keys())
        dot = sum(v1[t] * v2[t] for t in common)
        mag1 = math.sqrt(sum(x**2 for x in v1.values()))
        mag2 = math.sqrt(sum(x**2 for x in v2.values()))
        if mag1 == 0 or mag2 == 0:
            return 0.0
        return dot / (mag1 * mag2)

    def fit(self, movies):
        self.movies = movies
        self.movie_index = {m["id"]: i for i, m in enumerate(movies)}
        docs = [self.build_feature_string(m) for m in movies]
        self.tfidf_matrix = self.compute_tfidf(docs)

    def recommend(self, movie_id, top_n=12):
        if movie_id not in self.movie_index:
            return []
        idx = self.movie_index[movie_id]
        query_vec = self.tfidf_matrix[idx]
        scores = [(i, self.cosine_similarity(query_vec, vec))
                  for i, vec in enumerate(self.tfidf_matrix) if i != idx]
        scores.sort(key=lambda x: x[1], reverse=True)
        return [self.movies[i] for i, _ in scores[:top_n]]

    def search(self, query, top_n=20):
        query_vec = {t: 1.0 for t in query.lower().split()}
        scores = [(i, self.cosine_similarity(query_vec, vec))
                  for i, vec in enumerate(self.tfidf_matrix)]
        scores = [(i, s) for i, s in scores if s > 0]
        scores.sort(key=lambda x: x[1], reverse=True)
        return [self.movies[i] for i, _ in scores[:top_n]]


recommender = TeluguMLRecommender()
movie_cache = []
person_movie_cache = {}

# ── HELPERS ────────────────────────────────────────────────────────────────

def ok(data):
    return JSONResponse(content=json.loads(json.dumps(data, default=str)))

async def tmdb_get(path, params={}):
    if not TMDB_API_KEY:
        raise HTTPException(status_code=500, detail="TMDB_API_KEY not configured")
    p = dict(params)
    p["api_key"] = TMDB_API_KEY
    async with httpx.AsyncClient(timeout=15) as client:
        r = await client.get(f"{TMDB_BASE}{path}", params=p)
        r.raise_for_status()
        return r.json()

def make_movie(data):
    genre_names = data.get("genres", [])
    if genre_names and isinstance(genre_names[0], dict):
        genres = [g["name"] for g in genre_names]
    else:
        genres = []
    return {
        "id": int(data.get("id", 0)),
        "title": str(data.get("title", data.get("name", ""))),
        "overview": str(data.get("overview", "")),
        "poster": f"https://image.tmdb.org/t/p/w500{data['poster_path']}" if data.get("poster_path") else None,
        "backdrop": f"https://image.tmdb.org/t/p/original{data['backdrop_path']}" if data.get("backdrop_path") else None,
        "rating": round(float(data.get("vote_average", 0)), 1),
        "votes": int(data.get("vote_count", 0)),
        "release_date": str(data.get("release_date", "")),
        "year": str(data.get("release_date", ""))[:4],
        "genres": genres,
        "cast": [],
        "director": "",
        "popularity": float(data.get("popularity", 0)),
        "runtime": int(data.get("runtime") or 0),
    }

async def enrich_movie(movie_id):
    try:
        data = await tmdb_get(f"/movie/{movie_id}", {"append_to_response": "credits"})
        m = make_movie(data)
        cast = [c["name"] for c in data.get("credits", {}).get("cast", [])[:10]]
        crew = data.get("credits", {}).get("crew", [])
        director = next((c["name"] for c in crew if c["job"] == "Director"), "")
        m["cast"] = cast
        m["director"] = director
        m["runtime"] = int(data.get("runtime") or 0)
        return m
    except:
        return None

async def search_person_on_tmdb(name):
    search_name = PERSON_SEARCH_OVERRIDES.get(name, name)
    names_to_try = list(dict.fromkeys([search_name, name]))
    person_id = None
    for try_name in names_to_try:
        try:
            data = await tmdb_get("/search/person", {"query": try_name, "include_adult": False})
            results = data.get("results", [])
            if results:
                person_id = results[0]["id"]
                break
        except:
            continue
    if not person_id:
        return []
    try:
        credits = await tmdb_get(f"/person/{person_id}/movie_credits")
        all_credits = credits.get("cast", []) + credits.get("crew", [])
        seen = set()
        unique = []
        for m in all_credits:
            mid = m.get("id")
            if mid and mid not in seen:
                seen.add(mid)
                unique.append(m)
        # Priority: Telugu movies first
        telugu = [m for m in unique if m.get("original_language") == "te"]
        # If fewer than 5, also include other Indian language movies
        if len(telugu) < 5:
            indian = [m for m in unique
                      if m.get("original_language") in ("hi", "ta", "kn", "ml")
                      and m.get("vote_count", 0) > 100]
            telugu = telugu + indian
        telugu.sort(key=lambda x: x.get("popularity", 0), reverse=True)
        result = []
        for m in telugu[:24]:
            enriched = make_movie(m)
            enriched["cast"] = [name]
            if m.get("job") == "Director":
                enriched["director"] = name
            result.append(enriched)
        return result
    except:
        return []

async def load_telugu_movies():
    global movie_cache
    if movie_cache:
        return movie_cache
    movies = []
    seen_ids = set()
    for page in range(1, 8):
        try:
            data = await tmdb_get("/discover/movie", {
                "with_original_language": "te",
                "sort_by": "popularity.desc",
                "page": page,
                "vote_count.gte": 50
            })
            for m in data.get("results", []):
                if m["id"] not in seen_ids:
                    seen_ids.add(m["id"])
                    movies.append(m["id"])
        except:
            break
    detailed = []
    for mid in movies[:120]:
        d = await enrich_movie(mid)
        if d and d["title"]:
            detailed.append(d)
    movie_cache = detailed
    if detailed:
        recommender.fit(detailed)
    return detailed

# ── ROUTES ─────────────────────────────────────────────────────────────────

@app.on_event("startup")
async def startup():
    await load_telugu_movies()

@app.get("/")
def root():
    return ok({"status": "ok", "movies_loaded": len(movie_cache)})

@app.get("/health")
def health():
    return ok({"status": "healthy", "ml_model": "tfidf_cosine", "movies": len(movie_cache)})

@app.get("/movies")
async def get_all_movies(sort: str = "popularity", page: int = 1, limit: int = 20):
    movies = list(await load_telugu_movies())
    if sort == "rating":
        movies = sorted(movies, key=lambda x: x["rating"], reverse=True)
    elif sort == "year":
        movies = sorted(movies, key=lambda x: x["year"], reverse=True)
    else:
        movies = sorted(movies, key=lambda x: x["popularity"], reverse=True)
    start = (page - 1) * limit
    return ok({"results": movies[start:start+limit], "total": len(movies),
               "total_pages": math.ceil(len(movies)/limit), "page": page})

@app.get("/movies/trending")
async def trending():
    movies = list(await load_telugu_movies())
    return ok({"results": sorted(movies, key=lambda x: x["popularity"], reverse=True)[:20]})

@app.get("/movies/top_rated")
async def top_rated():
    movies = list(await load_telugu_movies())
    filtered = [m for m in movies if m["votes"] > 200]
    return ok({"results": sorted(filtered, key=lambda x: x["rating"], reverse=True)[:20]})

@app.get("/movies/latest")
async def latest():
    movies = list(await load_telugu_movies())
    return ok({"results": sorted(movies, key=lambda x: x["year"], reverse=True)[:20]})

@app.get("/movies/search")
async def search(q: str = Query(..., min_length=1)):
    movies = list(await load_telugu_movies())
    q_lower = q.lower()
    direct = [m for m in movies if
              q_lower in m["title"].lower() or
              q_lower in m["director"].lower() or
              any(q_lower in c.lower() for c in m["cast"])]
    ml_results = recommender.search(q, top_n=20)
    ml_ids = {m["id"] for m in direct}
    combined = direct + [m for m in ml_results if m["id"] not in ml_ids]
    return ok({"results": combined[:20], "query": q, "method": "hybrid_search"})

@app.get("/movies/{movie_id}/recommendations")
async def get_recommendations(movie_id: int):
    await load_telugu_movies()
    recs = recommender.recommend(movie_id, top_n=12)
    return ok({"results": recs, "method": "tfidf_cosine_similarity"})

@app.get("/movies/{movie_id}")
async def get_movie(movie_id: int):
    movies = list(await load_telugu_movies())
    movie = next((m for m in movies if m["id"] == movie_id), None)
    if not movie:
        movie = await enrich_movie(movie_id)
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    movie = dict(movie)
    movie["recommendations"] = recommender.recommend(movie_id, top_n=8)
    try:
        vdata = await tmdb_get(f"/movie/{movie_id}/videos")
        movie["videos"] = [{"key": v["key"], "type": v["type"], "site": v["site"]}
                           for v in vdata.get("results", [])]
    except:
        movie["videos"] = []
    return ok(movie)

@app.get("/hero/{name}")
async def by_hero(name: str):
    cache_key = f"hero_{name}"
    if cache_key not in person_movie_cache:
        results = await search_person_on_tmdb(name)
        if not results:
            movies = list(await load_telugu_movies())
            q = name.lower().split()[0]
            results = [m for m in movies if any(q in c.lower() for c in m.get("cast", []))]
        person_movie_cache[cache_key] = sorted(results, key=lambda x: x.get("popularity", 0), reverse=True)
    return ok({"results": person_movie_cache[cache_key], "person": name, "type": "hero"})

@app.get("/heroine/{name}")
async def by_heroine(name: str):
    cache_key = f"heroine_{name}"
    if cache_key not in person_movie_cache:
        results = await search_person_on_tmdb(name)
        if not results:
            movies = list(await load_telugu_movies())
            q = name.lower().split()[0]
            results = [m for m in movies if any(q in c.lower() for c in m.get("cast", []))]
        person_movie_cache[cache_key] = sorted(results, key=lambda x: x.get("popularity", 0), reverse=True)
    return ok({"results": person_movie_cache[cache_key], "person": name, "type": "heroine"})

@app.get("/director/{name}")
async def by_director(name: str):
    cache_key = f"director_{name}"
    if cache_key not in person_movie_cache:
        results = await search_person_on_tmdb(name)
        if not results:
            movies = list(await load_telugu_movies())
            q = name.lower().split()[-1]
            results = [m for m in movies if q in m.get("director", "").lower()]
        person_movie_cache[cache_key] = sorted(results, key=lambda x: x.get("popularity", 0), reverse=True)
    return ok({"results": person_movie_cache[cache_key], "person": name, "type": "director"})

@app.get("/genre/{genre}")
async def by_genre(genre: str):
    movies = list(await load_telugu_movies())
    filtered = [m for m in movies if genre.lower() in [g.lower() for g in m.get("genres", [])]]
    if not filtered:
        filtered = movies
    return ok({"results": sorted(filtered, key=lambda x: x["rating"], reverse=True)[:20], "genre": genre})

@app.get("/people/heroes")
def get_heroes():
    return ok({"heroes": TELUGU_HEROES})

@app.get("/people/heroines")
def get_heroines():
    return ok({"heroines": TELUGU_HEROINES})

@app.get("/people/directors")
def get_directors():
    return ok({"directors": TELUGU_DIRECTORS})

@app.get("/genres")
def get_genres():
    return ok({"genres": TELUGU_GENRES})

@app.get("/ml/info")
def ml_info():
    return ok({
        "algorithm": "TF-IDF + Cosine Similarity",
        "description": "Content-Based Filtering",
        "features": ["Title x2", "Cast x3", "Director x4", "Genre x2", "Overview x1"],
        "movies_indexed": len(movie_cache),
    })

@app.delete("/cache/clear")
def clear_cache():
    global person_movie_cache
    person_movie_cache = {}
    return ok({"message": "Cache cleared"})
