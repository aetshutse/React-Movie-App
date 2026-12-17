import { Link, NavLink } from "react-router-dom";
import { useMovieContext } from "../contexts/MovieContext";
import "../css/NavBar.css";

function NavBar() {
  const { favorites } = useMovieContext();

  return (
    <header className="site-header">
      <div className="navbar">
        <Link to="/" className="navbar-brand">
          Movie App
        </Link>

        <nav className="navbar-links" aria-label="Primary">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            Home
          </NavLink>
          <NavLink
            to="/favorites"
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            <span>Favorites</span>
            <span
              className="nav-badge tabular-nums"
              aria-label={`${favorites.length} saved`}
            >
              {favorites.length}
            </span>
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default NavBar;
