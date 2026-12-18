
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import catalogueService from "../../services/catalogueService";

const EpisodeDetailPage = () => {

  const { id } = useParams();

  const [episode, setEpisode] = useState(null);
  const [episodes, setEpisodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    const loadEpisode = async () => {

      try {
        setLoading(true);
        setError("");

        const data = await catalogueService.getEpisode(id);

        setEpisode(data);

        const seasonData =
          await catalogueService.getEpisodes(data.season);

        const list = Array.isArray(seasonData)
          ? seasonData
          : seasonData.results || [];

        setEpisodes(list);

      } catch {
        setError("Unable to load episode.");
      } finally {
        setLoading(false);
      }

    };

    loadEpisode();

  }, [id]);

  if (loading) {
    return (
      <div className="bg-gray-950 text-white text-center py-32">
        Loading episode...
      </div>
    );
  }

  if (error || !episode) {
    return (
      <div className="bg-gray-950 text-red-400 text-center py-32">
        {error || "Episode not found."}
      </div>
    );
  }

  const currentIndex = episodes.findIndex(
    (item) => item.id === episode.id
  );

  const previousEpisode =
    currentIndex > 0 ? episodes[currentIndex - 1] : null;

  const nextEpisode =
    currentIndex >= 0 && currentIndex < episodes.length - 1
      ? episodes[currentIndex + 1]
      : null;

  return (
    <div className="min-h-screen bg-gray-950 text-white
                    px-5 md:px-12 py-12">

      <div className="max-w-5xl mx-auto">

        <div className="mb-8">

          <p className="text-cyan-400 text-sm">
            Episode {episode.episode_number}
          </p>

          <h1 className="text-3xl md:text-4xl font-bold mt-3">
            {episode.title}
          </h1>

        </div>

        {/* Episode thumbnail */}

        <div className="aspect-video bg-black rounded-xl overflow-hidden">

          <img
            src={
              episode.thumbnail ||
              "https://placehold.co/1280x720?text=CineWave"
            }
            alt={episode.title}
            className="w-full h-full object-cover"
          />

        </div>

        {/* Episode information */}

        <div className="mt-8">

          <div className="flex flex-wrap gap-5 text-gray-400 text-sm">

            <span>
              Duration: {episode.duration} minutes
            </span>

            <span>
              Release: {episode.release_date || "Unknown"}
            </span>

          </div>

          <p className="text-gray-300 leading-8 mt-6">
            {episode.description}
          </p>

          <Link
            to={`/watch/episode/${episode.id}`}
            className="mt-6 inline-block rounded-lg bg-cyan-600 px-6 py-3 font-semibold hover:bg-cyan-500"
          >
            Watch Episode
          </Link>

        </div>

        {/* Episode navigation */}

        <div className="flex flex-wrap justify-between gap-4 mt-12">

          {previousEpisode ? (
            <Link
              to={`/series/episodes/${previousEpisode.id}`}
              className="bg-gray-800 hover:bg-gray-700
                         px-6 py-3 rounded-lg"
            >
              ← Previous Episode
            </Link>
          ) : (
            <span />
          )}

          {nextEpisode && (
            <Link
              to={`/series/episodes/${nextEpisode.id}`}
              className="bg-cyan-600 hover:bg-cyan-500
                         px-6 py-3 rounded-lg"
            >
              Next Episode →
            </Link>
          )}

        </div>

      </div>

    </div>
  );
};

export default EpisodeDetailPage;
