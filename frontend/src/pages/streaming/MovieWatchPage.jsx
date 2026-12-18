
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import VideoPlayer from "../../components/streaming/VideoPlayer";
import catalogueService from "../../services/catalogueService";
import streamingService from "../../services/streamingService";

export default function MovieWatchPage() {
  const { id } = useParams();

  const [movie, setMovie] = useState(null);
  const [metadata, setMetadata] = useState(null);
  const [initialPosition, setInitialPosition] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadMovie() {
      try {
        const [movieResponse, metadataResponse, historyResponse] =
          await Promise.all([
            catalogueService.getMovie(id),
            streamingService.getPlaybackMetadata("movie", id),
            streamingService.getWatchHistory(),
          ]);

        if (!active) return;

        setMovie(movieResponse.data);
        setMetadata(metadataResponse.data);

        const history = historyResponse.data.results
          ?? historyResponse.data;

        const record = history.find(
          (item) =>
            item.content_type === "movie" &&
            String(item.movie) === String(id) &&
            !item.completed
        );

        setInitialPosition(record?.position || 0);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.error ||
            "Unable to load this movie."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadMovie();

    return () => {
      active = false;
    };
  }, [id]);

  const saveProgress = useCallback(
    ({ position, duration }) => {
      streamingService.updateProgress({
        content_type: "movie",
        content_id: Number(id),
        position,
        duration,
      }).catch((err) => {
        console.error("Could not save watch progress:", err);
      });
    },
    [id]
  );

  if (loading) {
    return <div className="p-8 text-white">Loading movie...</div>;
  }

  if (error || !movie || !metadata) {
    return (
      <div className="p-8 text-red-400">
        {error || "Movie information is unavailable."}
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 text-white">
      <Link
        to={`/movies/${id}`}
        className="text-gray-300 hover:text-white"
      >
        ← Back to movie details
      </Link>

      <VideoPlayer
        title={movie.title}
        hlsUrl={metadata.hls_url}
        subtitles={metadata.subtitles}
        introStart={metadata.intro_start}
        introEnd={metadata.intro_end}
        initialPosition={initialPosition}
        onProgress={saveProgress}
      />

      <section>
        <h1 className="text-2xl font-bold">{movie.title}</h1>
        <p className="mt-2 text-gray-400">
          {movie.description}
        </p>
      </section>
    </main>
  );
}
