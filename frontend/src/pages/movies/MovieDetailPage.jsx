
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import FavoriteButton from "../../components/personalization/FavoriteButton";
import TrailerSection from "../../components/trailers/TrailerSection";
import catalogueService from "../../services/catalogueService";

const MovieDetailPage = () => {
  const { id } = useParams();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await catalogueService.getMovie(id);
        setMovie(data);
      } catch {
        setError("Movie not found or unavailable.");
      } finally {
        setLoading(false);
      }
    };

    fetchMovie();
  }, [id]);

  if (loading) {
    return (
      <div className="bg-gray-950 text-white text-center py-32">
        Loading movie...
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="bg-gray-950 text-red-400 text-center py-32">
        {error || "Movie not found."}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">

      <div className="relative min-h-[550px]">

        <img
          src={
            movie.backdrop ||
            movie.backdrop_url ||
            movie.poster ||
            "https://placehold.co/1200x600?text=CineWave"
          }
          alt={movie.title}
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />

        <div className="relative z-10 px-8 md:px-20 py-20
                        flex flex-col md:flex-row gap-10">

          <img
            src={
              movie.poster ||
              movie.poster_url ||
              "https://placehold.co/400x600"
            }
            alt={movie.title}
            className="w-64 rounded-xl shadow-2xl"
          />

          <div className="max-w-2xl pt-5">

            <h1 className="text-4xl md:text-5xl font-bold">
              {movie.title}
            </h1>

            <div className="flex flex-wrap gap-4 mt-5 text-gray-300">
              <span>
                {movie.release_date?.slice(0, 4) ||
                 movie.release_year}
              </span>

              <span>★ {movie.rating ?? "N/A"}</span>

              <span>
                {movie.duration
                  ? `${movie.duration} minutes`
                  : ""}
              </span>
            </div>

            <p className="mt-8 text-gray-300 leading-8">
              {movie.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to={`/watch/${movie.id}`}
                className="inline-block bg-cyan-600 hover:bg-cyan-500
                           px-8 py-3 rounded-lg font-semibold"
              >
                Watch Movie
              </Link>
              <FavoriteButton
                contentType="movie"
                contentId={movie.id}
              />
            </div>

            <div className="px-8 md:px-20 pb-16">
              <TrailerSection
                mediaType="movie"
                tmdbId={movie.tmdb_id}
              />
            </div>

          </div>
        </div>
      </div>

    </div>
  );
};

export default MovieDetailPage;
