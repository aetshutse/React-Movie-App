import { Link } from "react-router-dom";
import { useMovieContext } from "../contexts/MovieContext";
import MovieCard from "../components/MovieCard";

function Favorites() {
  const { favorites } = useMovieContext();

  return (
    <div className="page-view">
      <header className="page-header">
        <div className="page-heading">
          <h1>Favorites</h1>
          <p className="page-subtitle">
            Movies saved in this browser for quick access.
          </p>
        </div>

        <span
          className="meta-chip tabular-nums"
          role="status"
          aria-live="polite"
        >
          {favorites.length} {favorites.length === 1 ? "saved title" : "saved titles"}
        </span>
      </header>

      <section className="page-section" aria-label="Saved favorite movies">
        {favorites.length > 0 ? (
          <div className="movies-grid">
            {favorites.map((movie) => (
              <MovieCard movie={movie} key={movie.id} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h2>No saved movies yet</h2>
            <p>
              Select the favorite toggle on any movie poster to keep it in your watchlist.
            </p>
            <Link to="/" className="btn-primary">
              Browse popular movies
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

export default Favorites;
