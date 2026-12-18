
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import FavoriteButton from "../../components/personalization/FavoriteButton";
import TrailerSection from "../../components/trailers/TrailerSection";
import catalogueService from "../../services/catalogueService";

const SeriesDetailPage = () => {
  const { id } = useParams();

  const [series, setSeries] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSeries = async () => {
      try {
        setLoading(true);
        setError("");

        const data =
          await catalogueService.getSeriesDetail(id);

        setSeries(data);
      } catch {
        setError("Series not found or unavailable.");
      } finally {
        setLoading(false);
      }
    };

    fetchSeries();
  }, [id]);

  if (loading) {
    return (
      <div className="bg-gray-950 text-white text-center py-32">
        Loading series...
      </div>
    );
  }

  if (error || !series) {
    return (
      <div className="bg-gray-950 text-red-400 text-center py-32">
        {error || "Series not found."}
      </div>
    );
  }

  const seasonCount =
    series.number_of_seasons ??
    series.season_count ??
    series.total_seasons ??
    0;

  return (
    <div className="min-h-screen bg-gray-950 text-white">

      <div className="relative min-h-[550px]">

        <img
          src={
            series.backdrop ||
            series.backdrop_url ||
            series.poster ||
            "https://placehold.co/1200x600?text=CineWave"
          }
          alt={series.title}
          className="absolute inset-0 w-full h-full
                     object-cover opacity-30"
        />

        <div className="relative z-10 px-8 md:px-20 py-20
                        flex flex-col md:flex-row gap-10">

          <img
            src={
              series.poster ||
              series.poster_url ||
              "https://placehold.co/400x600"
            }
            alt={series.title}
            className="w-64 rounded-xl shadow-2xl"
          />

          <div className="max-w-2xl pt-5">

            <h1 className="text-4xl md:text-5xl font-bold">
              {series.title}
            </h1>

            <div className="flex flex-wrap gap-4 mt-5 text-gray-300">
              <span>
                {series.first_air_date?.slice(0, 4) ||
                 series.release_year}
              </span>

              <span>★ {series.rating ?? "N/A"}</span>

              <span>{seasonCount} Seasons</span>
            </div>

            <p className="mt-8 text-gray-300 leading-8">
              {series.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to={`/series/${series.id}/seasons`}
                className="inline-block bg-cyan-600 hover:bg-cyan-500
                           px-8 py-3 rounded-lg font-semibold"
              >
                Explore Seasons
              </Link>
              <FavoriteButton
                contentType="series"
                contentId={series.id}
              />
            </div>

            <div className="px-8 md:px-20 pb-16">
              <TrailerSection
                mediaType="tv"
                tmdbId={series.tmdb_id}
              />
            </div>

          </div>

        </div>
      </div>

    </div>
  );
};

export default SeriesDetailPage;
