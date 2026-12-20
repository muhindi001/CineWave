
import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import VideoPlayer from "../../components/streaming/VideoPlayer";
import WatchPageLayout from "../../components/streaming/WatchPageLayout";
import catalogueService from "../../services/catalogueService";
import streamingService from "../../services/streamingService";

function getPersonPhoto(person) {
  if (!person?.photo) return "";
  if (person.photo.startsWith("http")) return person.photo;
  return `${import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api"}`
    .replace(/\/api\/?$/, "") + person.photo;
}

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

        setMovie(movieResponse);
        setMetadata(metadataResponse.data);

        const history = historyResponse.results ?? historyResponse;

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

  const cast = (movie.credits || [])
    .filter((credit) => credit.role === "actor" && credit.person_details)
    .slice(0, 7);
  const subtitles = metadata.subtitles || [];

  const sidebar = (
    <>
      <section className="border-b border-white/10 p-4">
        <h2 className="font-semibold">Format</h2>
        <p className="mt-2 text-xs text-gray-400">
          Adaptive HLS streaming
        </p>
        <span className="mt-3 inline-flex rounded bg-white/10 px-2 py-1 text-xs text-gray-200">
          Auto quality
        </span>
      </section>
      <section className="p-4">
        <h2 className="font-semibold">Resources</h2>
        <p className="mt-1 text-xs text-gray-400">Source: CineWave</p>
        <h3 className="mt-5 text-sm font-medium">Subtitles</h3>
        {subtitles.length ? (
          <ul className="mt-2 space-y-2">
            {subtitles.map((subtitle) => (
              <li
                key={subtitle.id}
                className="rounded bg-white/5 px-3 py-2 text-xs text-gray-300"
              >
                {subtitle.label || subtitle.language}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-xs text-gray-500">
            No subtitles available
          </p>
        )}
      </section>
    </>
  );

  const details = (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.7fr)]">
      <section>
        <h2 className="mb-4 text-lg font-bold">
          Top Cast ({cast.length})
        </h2>
        {cast.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {cast.map((credit) => {
              const person = credit.person_details;
              const photo = getPersonPhoto(person);
              return (
                <div
                  key={credit.id}
                  className="flex min-w-0 items-center gap-3 rounded-lg border border-white/10 bg-[#1a1b1f] p-3"
                >
                  {photo ? (
                    <img
                      src={photo}
                      alt=""
                      className="h-12 w-12 shrink-0 rounded-md object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-white/10 text-sm font-semibold text-gray-300">
                      {person.name?.slice(0, 1) || "?"}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{person.name}</p>
                    {credit.character_name && (
                      <p className="truncate text-xs text-gray-400">
                        {credit.character_name}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-gray-400">Cast information unavailable.</p>
        )}
      </section>
      <section className="rounded-lg border border-white/10 bg-[#1a1b1f] p-4">
        <h2 className="text-lg font-bold">{movie.title}</h2>
        <div className="mt-3 flex flex-wrap gap-3 text-sm text-gray-400">
          {movie.release_date && <span>{movie.release_date.slice(0, 4)}</span>}
          {movie.duration > 0 && <span>{movie.duration} min</span>}
          {movie.rating != null && <span>★ {movie.rating}</span>}
        </div>
        <p className="mt-4 text-sm leading-6 text-gray-300">
          {movie.description || "No description available."}
        </p>
      </section>
    </div>
  );

  return (
    <WatchPageLayout
      backTo={`/movies/${id}`}
      backLabel="Back to movie"
      sidebar={sidebar}
      details={details}
      player={
        <VideoPlayer
          title={movie.title}
          hlsUrl={metadata.hls_url}
          subtitles={subtitles}
          introStart={metadata.intro_start}
          introEnd={metadata.intro_end}
          initialPosition={initialPosition}
          onProgress={saveProgress}
        />
      }
    />
  );
}
