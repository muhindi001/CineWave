
import { useEffect, useState } from "react";
import TrailerPlayer from "./TrailerPlayer";
import trailerService from "../../services/trailerService";

export default function TrailerSection({ mediaType, tmdbId }) {
  const [trailers, setTrailers] = useState([]);
  const [selectedTrailer, setSelectedTrailer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchTrailers = async () => {
      if (!["movie", "tv"].includes(mediaType) || !tmdbId) {
        setTrailers([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        setSelectedTrailer(null);

        const data = await trailerService.getTrailers(mediaType, tmdbId);
        if (cancelled) return;
        setTrailers(data);

      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.error ||
            "Unable to load trailers."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchTrailers();

    return () => {
      cancelled = true;
    };
  }, [mediaType, tmdbId]);

  if (loading) {
    return (
      <p className="mt-6 text-gray-400">
        Loading trailers...
      </p>
    );
  }

  if (error) {
    return (
      <p className="mt-6 text-red-400">{error}</p>
    );
  }

  if (!trailers.length) return null;

  return (
    <section className="mt-8">
      <h2 className="mb-5 text-2xl font-bold text-white">
        Official Trailers
      </h2>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {trailers.map((trailer) => (
          <button
            key={trailer.id}
            onClick={() => setSelectedTrailer(trailer)}
            className="overflow-hidden rounded-xl bg-gray-900 text-left"
          >
            <div className="relative">
              <img
                src={`https://img.youtube.com/vi/${trailer.key}/hqdefault.jpg`}
                alt={trailer.name}
                className="aspect-video w-full object-cover"
                loading="lazy"
              />

              <span className="absolute inset-0 flex items-center justify-center bg-black/30 text-5xl text-white">
                ▶
              </span>
            </div>

            <div className="p-3">
              <h3 className="font-semibold text-white">
                {trailer.name}
              </h3>

              <p className="mt-1 text-sm text-gray-400">
                {trailer.type}
                {trailer.official ? " • Official" : ""}
              </p>
            </div>
          </button>
        ))}
      </div>

      {selectedTrailer && (
        <TrailerPlayer
          trailer={selectedTrailer}
          onClose={() => setSelectedTrailer(null)}
        />
      )}
    </section>
  );
}
