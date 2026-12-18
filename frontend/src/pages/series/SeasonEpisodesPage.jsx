
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import catalogueService from "../../services/catalogueService";
import EpisodeList from "../../components/series/EpisodeList";

const SeasonEpisodesPage = () => {

  const { id } = useParams();

  const [season, setSeason] = useState(null);
  const [episodes, setEpisodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    const loadSeason = async () => {

      try {
        setLoading(true);
        setError("");

        const [seasonData, episodeData] = await Promise.all([
          catalogueService.getSeason(id),
          catalogueService.getEpisodes(id),
        ]);

        setSeason(seasonData);

        setEpisodes(
          Array.isArray(episodeData)
            ? episodeData
            : episodeData.results || []
        );

      } catch {
        setError("Unable to load season episodes.");
      } finally {
        setLoading(false);
      }

    };

    loadSeason();

  }, [id]);

  if (loading) {
    return (
      <div className="bg-gray-950 text-white text-center py-32">
        Loading episodes...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gray-950 text-red-400 text-center py-32">
        {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white
                    px-5 md:px-10 py-12">

      <Link
        to={`/series/${season.series}/seasons`}
        className="text-cyan-400 hover:text-cyan-300"
      >
        ← Back to Seasons
      </Link>

      <div className="mt-8 mb-10">

        <h1 className="text-4xl font-bold">
          {season.title || `Season ${season.season_number}`}
        </h1>

        <p className="text-gray-400 mt-3">
          {episodes.length} Episodes
        </p>

        <p className="text-gray-300 mt-5 max-w-3xl">
          {season.description}
        </p>

      </div>

      <EpisodeList episodes={episodes} />

    </div>
  );
};

export default SeasonEpisodesPage;
