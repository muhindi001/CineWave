
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import VideoPlayer from "../../components/streaming/VideoPlayer";
import catalogueService from "../../services/catalogueService";
import streamingService from "../../services/streamingService";

export default function EpisodeWatchPage() {
  const { id } = useParams();

  const [episode, setEpisode] = useState(null);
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

    async function loadEpisode() {
      try {
        const [episodeResponse, metadataResponse, historyResponse] =
          await Promise.all([
            catalogueService.getEpisode(id),
            streamingService.getPlaybackMetadata("episode", id),
            streamingService.getWatchHistory(),
          ]);

        if (!active) return;

        setEpisode(episodeResponse.data);
        setMetadata(metadataResponse.data);

        const history = historyResponse.data.results
          ?? historyResponse.data;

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

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 text-white">
      <Link
        to={`/series/seasons/${episode.season}`}
        className="text-gray-300 hover:text-white"
      >
        ← Back to episodes
      </Link>

      <VideoPlayer
        title={episode.title}
        hlsUrl={metadata.hls_url}
        subtitles={metadata.subtitles}
        introStart={metadata.intro_start}
        introEnd={metadata.intro_end}
        initialPosition={initialPosition}
        onProgress={saveProgress}
        onEnded={handleEpisodeEnded}
      />

      <section>
        <h1 className="text-2xl font-bold">{episode.title}</h1>
        <p className="mt-2 text-gray-400">
          {episode.description}
        </p>
      </section>
    </main>
  );
}
