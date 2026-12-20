
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import VideoPlayer from "../../components/streaming/VideoPlayer";
import WatchPageLayout from "../../components/streaming/WatchPageLayout";
import catalogueService from "../../services/catalogueService";
import streamingService from "../../services/streamingService";

export default function EpisodeWatchPage() {
  const { id } = useParams();

  const [episode, setEpisode] = useState(null);
  const [season, setSeason] = useState(null);
  const [metadata, setMetadata] = useState(null);
  const [initialPosition, setInitialPosition] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

const handleEpisodeEnded = () => {
  if (episode.next_episode?.id) {
    navigate(
      `/watch/episode/${episode.next_episode.id}`
    );
  }
};

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    async function loadEpisode() {
      try {
        const [episodeResponse, metadataResponse, historyResponse] =
          await Promise.all([
            catalogueService.getEpisode(id),
            streamingService.getPlaybackMetadata("episode", id),
            streamingService.getWatchHistory(),
          ]);

        if (!active) return;

        const episodeData = episodeResponse;
        const seasonData = await catalogueService.getSeason(episodeData.season);
        if (!active) return;

        setEpisode(episodeData);
        setSeason(seasonData);
        setMetadata(metadataResponse.data);

        const history = historyResponse.results ?? historyResponse;

        const record = history.find(
          (item) =>
            item.content_type === "episode" &&
            String(item.episode) === String(id) &&
            !item.completed
        );

        setInitialPosition(record?.position || 0);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.error ||
            "Unable to load this episode."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadEpisode();

    return () => {
      active = false;
    };
  }, [id]);

  const saveProgress = useCallback(
    ({ position, duration }) => {
      streamingService.updateProgress({
        content_type: "episode",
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
    return <div className="p-8 text-white">Loading episode...</div>;
  }

  if (error || !episode || !metadata) {
    return (
      <div className="p-8 text-red-400">
        {error || "Episode information is unavailable."}
      </div>
    );
  }

  const episodes = season.episodes || [];
  const subtitleTracks = metadata.subtitles || [];
  const backTo = `/series/seasons/${episode.season}`;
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
        <h3 className="mt-5 text-sm font-medium">
          Season {season.season_number}
        </h3>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {episodes.map((seasonEpisode) => (
            <Link
              key={seasonEpisode.id}
              to={`/watch/episode/${seasonEpisode.id}`}
              aria-current={String(seasonEpisode.id) === String(id) ? "page" : undefined}
              className={`rounded px-2 py-2 text-center text-xs font-semibold transition ${
                String(seasonEpisode.id) === String(id)
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "bg-white/5 text-gray-300 hover:bg-white/10"
              }`}
            >
              {String(seasonEpisode.episode_number).padStart(2, "0")}
            </Link>
          ))}
        </div>
        {subtitleTracks.length > 0 && (
          <>
            <h3 className="mt-5 text-sm font-medium">Subtitles</h3>
            <ul className="mt-2 space-y-2">
              {subtitleTracks.map((subtitle) => (
                <li
                  key={subtitle.id}
                  className="rounded bg-white/5 px-3 py-2 text-xs text-gray-300"
                >
                  {subtitle.label || subtitle.language}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </>
  );
  const details = (
    <section className="max-w-4xl">
      <p className="text-sm text-cyan-300">
        Season {season.season_number} · Episode {episode.episode_number}
      </p>
      <h1 className="mt-2 text-2xl font-bold">{episode.title}</h1>
      <p className="mt-3 leading-7 text-gray-400">
        {episode.description || "No description available."}
      </p>
      <Link
        to={backTo}
        className="mt-5 inline-flex text-sm text-gray-300 transition hover:text-white"
      >
        View all episodes
      </Link>
    </section>
  );

  return (
    <WatchPageLayout
      backTo={backTo}
      backLabel={`Season ${season.season_number}`}
      sidebar={sidebar}
      details={details}
      player={
        <VideoPlayer
          title={episode.title}
          hlsUrl={metadata.hls_url}
          subtitles={subtitleTracks}
          introStart={metadata.intro_start}
          introEnd={metadata.intro_end}
          initialPosition={initialPosition}
          onProgress={saveProgress}
          onEnded={handleEpisodeEnded}
        />
      }
    />
  );
}
