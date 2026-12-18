
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import catalogueService from "../../services/catalogueService";
import SeasonCard from "../../components/series/SeasonCard";

const SeasonsPage = () => {

  const { id } = useParams();

  const [series, setSeries] = useState(null);
  const [seasons, setSeasons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    const loadData = async () => {

      try {
        setLoading(true);
        setError("");

        const [seriesData, seasonData] = await Promise.all([
          catalogueService.getSeriesDetail(id),
          catalogueService.getSeasons(id),
        ]);

        setSeries(seriesData);

        setSeasons(
          Array.isArray(seasonData)
            ? seasonData
            : seasonData.results || []
        );

      } catch {
        setError("Unable to load series seasons.");
      } finally {
        setLoading(false);
      }

    };

    loadData();

  }, [id]);

  if (loading) {
    return (
      <div className="bg-gray-950 text-white text-center py-32">
        Loading seasons...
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
        to={`/series/${id}`}
        className="text-cyan-400 hover:text-cyan-300"
      >
        ← Back to Series
      </Link>

      <div className="mt-8 mb-10">

        <h1 className="text-4xl font-bold">
          {series?.title}
        </h1>

        <p className="text-gray-400 mt-3">
          Seasons and episodes
        </p>

      </div>

      {seasons.length === 0 ? (
        <p className="text-gray-400">
          No seasons available.
        </p>
      ) : (

        <div className="grid grid-cols-1 sm:grid-cols-2
                        lg:grid-cols-3 xl:grid-cols-4 gap-6">

          {seasons.map((season) => (
            <SeasonCard
              key={season.id}
              season={season}
            />
          ))}

        </div>

      )}

    </div>
  );
};

export default SeasonsPage;
