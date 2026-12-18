
import { Link } from "react-router-dom";
import TrailerHoverPreview from "../trailers/TrailerHoverPreview";

const SeriesCard = ({ series }) => {
  const poster =
    series.poster ||
    series.poster_url ||
    series.thumbnail ||
    "https://placehold.co/400x600?text=No+Poster";
  const seasonCount =
    series.number_of_seasons ??
    series.season_count ??
    series.total_seasons ??
    0;

  return (
    <Link
      to={`/series/${series.id}`}
      className="group block bg-gray-900 rounded-xl overflow-hidden
                 border border-gray-800 hover:border-cyan-500
                 transition duration-300"
    >
      <TrailerHoverPreview item={series} mediaType="tv">
        <div className="aspect-[2/3] overflow-hidden relative">
          <img
            src={poster}
            alt={series.title}
            loading="lazy"
            className="w-full h-full object-cover
                       group-hover:scale-105 transition duration-500"
          />

          <span className="absolute top-3 right-3 bg-black/80
                           text-yellow-400 px-2 py-1 rounded text-sm">
            ★ {series.rating ?? "N/A"}
          </span>
        </div>
      </TrailerHoverPreview>

      <div className="p-3">

        <h3 className="font-semibold text-white truncate
                       group-hover:text-cyan-400">
          {series.title}
        </h3>

        <div className="flex justify-between text-sm
                        text-gray-400 mt-2">
          <span>
            {series.first_air_date?.slice(0, 4) ||
             series.release_year ||
             "Unknown"}
          </span>

          <span>
            {seasonCount ? `${seasonCount} Seasons` : ""}
          </span>
        </div>

        <p className="text-gray-400 text-xs mt-2 line-clamp-2">
          {series.description || "No description available."}
        </p>

      </div>
    </Link>
  );
};

export default SeriesCard;
