
import { Link } from "react-router-dom";

const SeasonCard = ({ season }) => {

  return (
    <Link
      to={`/series/seasons/${season.id}`}
      className="group bg-gray-900 border border-gray-800
                 rounded-xl overflow-hidden hover:border-cyan-500
                 transition"
    >

      <div className="aspect-video overflow-hidden">

        <img
          src={
            season.poster ||
            "https://placehold.co/600x350?text=Season"
          }
          alt={season.title || `Season ${season.season_number}`}
          className="w-full h-full object-cover
                     group-hover:scale-105 transition duration-500"
        />

      </div>

      <div className="p-5">

        <h3 className="text-white text-lg font-semibold">
          {season.title || `Season ${season.season_number}`}
        </h3>

        <p className="text-gray-400 text-sm mt-2">
          {season.episode_count || 0} Episodes
        </p>

        <p className="text-gray-400 text-sm mt-2">
          {season.release_date || "Release date unavailable"}
        </p>

      </div>

    </Link>
  );
};

export default SeasonCard;
