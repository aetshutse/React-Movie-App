import { useState } from "react";
import { useMovieContext } from "../contexts/MovieContext";
import "../css/MovieCard.css";

function MovieCard({ movie }) {
  const { isFavorite, addToFavorites, removeFromFavorites } = useMovieContext();
  const [failedPosterPath, setFailedPosterPath] = useState(null);

  const favorite = isFavorite(movie.id);
  const hasPoster =
    Boolean(movie.poster_path) && failedPosterPath !== movie.poster_path;
  const releaseYear = movie.release_date?.slice(0, 4) || "—";
  const hasRating =
    typeof movie.vote_average === "number" && movie.vote_average > 0;

  function onFavoriteClick() {
    if (favorite) {
      removeFromFavorites(movie.id);
    } else {
      addToFavorites(movie);
    }
  }

  return (
    <article className="movie-card">
      <div className="movie-poster">
        {hasPoster ? (
          <img
            src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
            alt={movie.title || "Movie poster"}
            loading="lazy"
            decoding="async"
            onError={() => setFailedPosterPath(movie.poster_path)}
          />
        ) : (
          <div className="movie-poster-fallback" aria-hidden="true">
            <span className="poster-fallback-label tabular-nums">NO POSTER</span>
          </div>
        )}

        <button
          type="button"
          className={`favorite-btn${favorite ? " active" : ""}`}
          onClick={onFavoriteClick}
          aria-pressed={favorite}
          aria-label={
            favorite
              ? `Remove ${movie.title} from favorites`
              : `Add ${movie.title} to favorites`
          }
        >
          <svg
            className="favorite-icon"
            viewBox="0 0 24 24"
            fill={favorite ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>
      </div>

      <div className="movie-info">
        <h3 className="movie-title" title={movie.title}>
          {movie.title}
        </h3>
        <div className="movie-meta tabular-nums">
          <span>{releaseYear}</span>
          {hasRating && (
            <span className="movie-rating" aria-label={`Rated ${movie.vote_average.toFixed(1)} out of 10`}>
              {movie.vote_average.toFixed(1)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export default MovieCard;
