
import { Link } from "react-router-dom";
import TrailerHoverPreview from "../trailers/TrailerHoverPreview";

const MovieCard = ({ movie }) => {
  const poster =
    movie.poster ||
    movie.poster_url ||
    movie.thumbnail ||
    "https://placehold.co/400x600?text=No+Poster";

  return (
    <Link
      to={`/movies/${movie.id}`}
      className="group block overflow-hidden rounded-xl bg-gray-900
                 border border-gray-800 hover:border-cyan-500
                 transition duration-300"
    >
      <TrailerHoverPreview item={movie} mediaType="movie">
        <div className="relative aspect-[2/3] overflow-hidden">
          <img
            src={poster}
            alt={movie.title}
            className="w-full h-full object-cover group-hover:scale-105
                       transition duration-500"
            loading="lazy"
          />

          <div className="absolute top-3 right-3 bg-black/80
                          text-yellow-400 px-2 py-1 rounded text-sm">
            ★ {movie.rating ?? "N/A"}
          </div>

          {movie.is_featured && (
            <span className="absolute top-3 left-3 bg-cyan-600
                             text-white px-2 py-1 rounded text-xs">
              Featured
            </span>
          )}
        </div>
      </TrailerHoverPreview>

      <div className="p-3">
        <h3 className="font-semibold text-white truncate
                       group-hover:text-cyan-400">
          {movie.title}
        </h3>

        <div className="flex justify-between text-sm
                        text-gray-400 mt-2">
          <span>
            {movie.release_date?.slice(0, 4) ||
             movie.release_year ||
             "Unknown"}
          </span>

          <span>
            {movie.duration ? `${movie.duration} min` : ""}
          </span>
        </div>

        <p className="text-gray-400 text-xs mt-2 line-clamp-2">
          {movie.description || "No description available."}
        </p>
      </div>
    </Link>
  );
};

export default MovieCard;
