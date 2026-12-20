import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { createPortal } from "react-dom";
import catalogueService from "../../services/catalogueService";
import trailerService from "../../services/trailerService";

const PREVIEW_WIDTH = 340;
const PREVIEW_HEIGHT = 370;

function getYear(item) {
  return (
    item.release_date?.slice(0, 4) ||
    item.first_air_date?.slice(0, 4) ||
    item.release_year ||
    ""
  );
}

export default function TrailerHoverPreview({ item, mediaType, children }) {
  const posterRef = useRef(null);
  const iframeRef = useRef(null);
  const closeTimer = useRef(null);
  const mutedRef = useRef(true);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState(null);
  const [trailers, setTrailers] = useState(null);
  const [error, setError] = useState("");
  const [muted, setMuted] = useState(true);
  const [startingPlayback, setStartingPlayback] = useState(false);
  const trailer = trailers?.[0];

  const updatePosition = () => {
    const rect = posterRef.current?.getBoundingClientRect();
    if (!rect) return;

    setPosition({
      left: Math.max(
        12,
        Math.min(
          rect.left + rect.width / 2 - PREVIEW_WIDTH / 2,
          window.innerWidth - PREVIEW_WIDTH - 12
        )
      ),
      top: Math.max(
        12,
        Math.min(
          rect.top + rect.height / 2 - PREVIEW_HEIGHT / 2,
          window.innerHeight - PREVIEW_HEIGHT - 12
        )
      ),
    });
  };

  const openPreview = () => {
    window.clearTimeout(closeTimer.current);
    updatePosition();
    setOpen(true);
  };

  const scheduleClose = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), 180);
  };

  const sendMuteCommand = (shouldMute) => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({
        event: "command",
        func: shouldMute ? "mute" : "unMute",
        args: [],
      }),
      "https://www.youtube-nocookie.com"
    );
  };

  const toggleMute = (event) => {
    event.preventDefault();
    event.stopPropagation();
    const nextMuted = !mutedRef.current;
    mutedRef.current = nextMuted;
    setMuted(nextMuted);
    sendMuteCommand(nextMuted);
  };

  useEffect(() => {
    if (!open || !item.tmdb_id) return undefined;

    let active = true;
    setTrailers(null);
    setError("");

    trailerService
      .getTrailers(mediaType, item.tmdb_id)
      .then((results) => {
        if (active) setTrailers(results);
      })
      .catch((requestError) => {
        if (active) {
          setTrailers([]);
          setError(
            requestError.response?.data?.error ||
              "Trailer preview is unavailable."
          );
        }
      });

    return () => {
      active = false;
    };
  }, [open, mediaType, item.tmdb_id]);

  useEffect(() => {
    if (!open) return;
    mutedRef.current = true;
    setMuted(true);
  }, [open, trailer?.key]);

  useEffect(() => {
    if (!open) return undefined;

    const reposition = () => updatePosition();
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);

    return () => {
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
  }, [open]);

  useEffect(
    () => () => {
      window.clearTimeout(closeTimer.current);
    },
    []
  );

  const year = getYear(item);
  const labels = [
    ...(item.genre_details || []).map((genre) => genre.name),
    ...(item.category_details || []).map((category) => category.name),
  ].filter(Boolean);
  const startPlayback = async () => {
    if (mediaType === "movie") {
      window.location.assign(`/watch/movie/${item.id}`);
      return;
    }

    setStartingPlayback(true);
    setError("");

    try {
      const seasonResponse = await catalogueService.getSeasons(item.id);
      const seasons = Array.isArray(seasonResponse)
        ? seasonResponse
        : seasonResponse.results || [];

      for (const season of seasons) {
        const episodeResponse = await catalogueService.getEpisodes(season.id);
        const episodes = Array.isArray(episodeResponse)
          ? episodeResponse
          : episodeResponse.results || [];
        const firstEpisode = episodes[0];

        if (firstEpisode) {
          window.location.assign(`/watch/episode/${firstEpisode.id}`);
          return;
        }
      }

      setError("No episodes are available to play.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.error ||
          "Unable to start playback. Please try again."
      );
    } finally {
      setStartingPlayback(false);
    }
  };

  return (
    <div
      ref={posterRef}
      className="relative"
      onPointerEnter={openPreview}
      onPointerLeave={scheduleClose}
      onFocus={openPreview}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) scheduleClose();
      }}
    >
      {children}
      {open &&
        position &&
        createPortal(
          <div
            className="fixed z-[10000] w-[min(340px,calc(100vw-24px))] overflow-hidden rounded-xl border border-white/15 bg-[#111318] text-white shadow-2xl shadow-black/70"
            style={{ left: position.left, top: position.top }}
            onPointerEnter={() => window.clearTimeout(closeTimer.current)}
            onPointerLeave={scheduleClose}
          >
            <div className="relative aspect-video bg-black">
              {trailer ? (
                <iframe
                  ref={iframeRef}
                  src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(
                    trailer.key
                  )}?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(
                    window.location.origin
                  )}`}
                  title={`${item.title} trailer preview`}
                  className="pointer-events-none h-full w-full"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  referrerPolicy="strict-origin-when-cross-origin"
                  onLoad={() => sendMuteCommand(mutedRef.current)}
                />
              ) : (
                <img
                  src={item.backdrop || item.backdrop_url || item.poster || item.poster_url}
                  alt=""
                  className="h-full w-full object-cover"
                />
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111318] via-transparent to-black/20" />
              <span className="absolute bottom-2 right-3 rounded bg-black/60 px-2 py-1 text-[10px] text-gray-200">
                {trailer
                  ? `PREVIEW · ${muted ? "MUTED" : "SOUND ON"}`
                  : "PREVIEW"}
              </span>
              {trailer && (
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? "Turn trailer sound on" : "Mute trailer"}
                  title={muted ? "Turn sound on" : "Mute"}
                  className="absolute right-3 top-3 z-10 rounded-full bg-black/70 p-2 text-white transition hover:bg-black"
                >
                  {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </button>
              )}
            </div>

            <div className="space-y-2 p-3">
              <h3 className="line-clamp-1 text-base font-bold">{item.title}</h3>
              <div className="flex flex-wrap items-center gap-x-2 text-xs text-gray-300">
                <span className="font-semibold text-amber-300">
                  ★ {item.rating ?? "—"}
                </span>
                {year && <span>{year}</span>}
                {item.country && <span>{item.country}</span>}
                {labels.length > 0 && (
                  <span className="line-clamp-1">{labels.join(", ")}</span>
                )}
              </div>
              <p className="line-clamp-2 min-h-9 text-xs leading-5 text-gray-300">
                {item.description || "Discover more about this title."}
              </p>
              {error && <p className="text-xs text-gray-400">{error}</p>}
              <button
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  startPlayback();
                }}
                disabled={startingPlayback}
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-gray-900 transition hover:bg-gray-200 disabled:cursor-wait disabled:opacity-70"
              >
                <span aria-hidden="true">▶</span>
                <span>{startingPlayback ? "Loading..." : "Play"}</span>
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
