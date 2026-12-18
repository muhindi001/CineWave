
import { Link } from "react-router-dom";

const CatalogueNavigation = () => {
  return (
    <nav className="flex items-center gap-6 text-gray-300">

      <Link to="/" className="hover:text-cyan-400">
        Home
      </Link>

      <Link to="/movies" className="hover:text-cyan-400">
        Movies
      </Link>

      <Link to="/series" className="hover:text-cyan-400">
        TV Series
      </Link>

      <Link to="/watchlist" className="hover:text-cyan-400">
        Watchlist
      </Link>

      <Link to="/profile">
        My Profile
      </Link>

      <Link to="/profile/favorites">
        Favorites
      </Link>

      <Link to="/profile/recommendations">
        For You
      </Link>

    </nav>
  );
};

export default CatalogueNavigation;
