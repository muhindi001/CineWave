
import { Link } from "react-router-dom";

const EpisodeCard = ({ episode }) => {

  return (
    <Link
      to={`/series/episodes/${episode.id}`}
      className="flex flex-col md:flex-row gap-5
                 bg-gray-900 border border-gray-800
                 rounded-xl overflow-hidden
                 hover:border-cyan-500 transition"
    >

      <div className="relative w-full md:w-64 aspect-video shrink-0">

        <img
          src={
            episode.thumbnail ||
            "https://placehold.co/640x360?text=Episode"
          }
          alt={episode.title}
          className="w-full h-full object-cover"
        />

        <span className="absolute bottom-2 right-2
                         bg-black/80 text-white text-xs
                         px-2 py-1 rounded">
          {episode.duration} min
        </span>

      </div>

      <div className="p-4">

        <p className="text-cyan-400 text-sm">
          Episode {episode.episode_number}
        </p>

        <h3 className="text-white text-xl font-semibold mt-2">
          {episode.title}
        </h3>

        <p className="text-gray-400 text-sm mt-3 line-clamp-3">
          {episode.description || "No description available."}
        </p>

        <p className="text-gray-500 text-xs mt-3">
          {episode.release_date || ""}
        </p>

      </div>

    </Link>
  );
};

export default EpisodeCard;
