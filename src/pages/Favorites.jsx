import { Link } from "react-router-dom";
import { useMovieContext } from "../contexts/MovieContext";
import MovieCard from "../components/MovieCard";
import "../css/Favorites.css";

function Favorites() {
  const { favorites } = useMovieContext();

  return (
    <div className="favorites">
      <header className="favorites-header">
        <div className="favorites-heading">
          <h1>Favorites</h1>
          <p className="favorites-subtitle">
            Movies saved in this browser for quick access.
          </p>
        </div>

        <span
          className="favorites-count tabular-nums"
          role="status"
          aria-live="polite"
        >
          {favorites.length} {favorites.length === 1 ? "saved title" : "saved titles"}
        </span>
      </header>

      <section className="favorites-section" aria-label="Saved favorite movies">
        {favorites.length > 0 ? (
          <div className="movies-grid">
            {favorites.map((movie) => (
              <MovieCard movie={movie} key={movie.id} />
            ))}
          </div>
        ) : (
          <div className="favorites-empty">
            <h2>No saved movies yet</h2>
            <p>
              Select the favorite toggle on any movie poster to keep it in your watchlist.
            </p>
            <Link to="/" className="favorites-cta">
              Browse popular movies
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

export default Favorites;
