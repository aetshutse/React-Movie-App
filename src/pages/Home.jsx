import { useState, useEffect } from "react";
import MovieCard from "../components/MovieCard";
import { searchMovies, getPopularMovies } from "../services/api";
import "../css/Home.css";

const SKELETON_COUNT = 12;

function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [movies, setMovies] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    const loadInitialMovies = async () => {
      try {
        const popularMovies = await getPopularMovies();
        if (!ignore) {
          setMovies(popularMovies);
          setError(null);
        }
      } catch {
        if (!ignore) {
          setError("Could not load popular movies. Ensure the API server is running.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadInitialMovies();

    return () => {
      ignore = true;
    };
  }, []);

  const runSearch = async (rawQuery) => {
    const trimmedQuery = rawQuery.trim();
    if (!trimmedQuery || loading) return;

    setLoading(true);
    setError(null);

    try {
      const searchResults = await searchMovies(trimmedQuery);
      setMovies(searchResults);
      setActiveQuery(trimmedQuery);
    } catch {
      setError("Could not complete search. Try again in a moment.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (event) => {
    event.preventDefault();
    runSearch(searchQuery);
  };

  const handleReset = async () => {
    if (loading) return;

    setSearchQuery("");
    setActiveQuery("");
    setError(null);
    setLoading(true);

    try {
      const popularMovies = await getPopularMovies();
      setMovies(popularMovies);
    } catch {
      setError("Could not load popular movies. Ensure the API server is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-view">
      <header className="page-header home-header">
        <div className="page-heading">
          <h1>Discover Movies</h1>
          <p className="page-subtitle">
            Browse popular releases on TMDB or search by title to build your watchlist.
          </p>
        </div>

        <form onSubmit={handleSearch} className="search-form" role="search">
          <input
            type="text"
            placeholder="Search by movie title..."
            className="search-input"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            maxLength={100}
            aria-label="Search movies by title"
            disabled={loading}
          />
          <div className="search-actions">
            {activeQuery && (
              <button
                type="button"
                className="btn-secondary"
                onClick={handleReset}
                disabled={loading}
              >
                Reset
              </button>
            )}
            <button
              type="submit"
              className="btn-primary"
              disabled={loading || !searchQuery.trim()}
            >
              Search
            </button>
          </div>
        </form>
      </header>

      <section className="page-section" aria-labelledby="catalog-heading">
        <div className="section-bar">
          <h2 id="catalog-heading" className="section-title">
            {activeQuery ? `Results for "${activeQuery}"` : "Popular Now"}
          </h2>
          <span className="meta-chip tabular-nums" role="status" aria-live="polite">
            {loading
              ? "Loading..."
              : `${movies.length} ${movies.length === 1 ? "title" : "titles"}`}
          </span>
        </div>

        {error && (
          <div className="status-banner" role="alert">
            <p className="status-banner-text">{error}</p>
            <button
              type="button"
              className="btn-secondary"
              onClick={activeQuery ? () => runSearch(activeQuery) : handleReset}
              disabled={loading}
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div
            className="movies-grid"
            aria-busy="true"
            aria-label="Loading movies"
          >
            {Array.from({ length: SKELETON_COUNT }, (_, index) => (
              <div className="movie-skeleton" key={index} aria-hidden="true">
                <div className="skeleton-poster" />
                <div className="skeleton-info">
                  <div className="skeleton-line skeleton-line-title" />
                  <div className="skeleton-line skeleton-line-meta" />
                </div>
              </div>
            ))}
          </div>
        ) : !error && movies.length === 0 ? (
          <div className="empty-state">
            <h3>No matching titles</h3>
            <p>
              {activeQuery
                ? `No movies matched "${activeQuery}". Check the spelling or try a broader title.`
                : "No popular movies are available right now."}
            </p>
            {activeQuery && (
              <button
                type="button"
                className="btn-secondary"
                onClick={handleReset}
              >
                Back to popular movies
              </button>
            )}
          </div>
        ) : (
          <div className="movies-grid">
            {movies.map((movie) => (
              <MovieCard movie={movie} key={movie.id} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Home;
