
import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";

import QualitySelector from "./QualitySelector";
import PlaybackSpeed from "./PlaybackSpeed";
import SubtitleSelector from "./SubtitleSelector";
import SkipIntro from "./SkipIntro";

export default function VideoPlayer({
  hlsUrl,
  subtitles = [],
  initialPosition = 0,
  introStart = 0,
  introEnd = 0,
  onProgress,
  onEnded,
  title,
}) {
  const videoRef = useRef(null);
  const hlsRef = useRef(null);
  const progressTimer = useRef(null);

  const [levels, setLevels] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState(-1);
  const [speed, setSpeed] = useState(1);
  const [selectedSubtitle, setSelectedSubtitle] = useState("");
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isBuffering, setIsBuffering] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
  const handleKeyDown = (event) => {
    const video = videoRef.current;

    if (!video) return;

    const target = event.target;

    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target instanceof HTMLSelectElement
    ) {
      return;
    }

    if (event.code === "Space") {
      event.preventDefault();

      if (video.paused) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    }

    if (event.code === "ArrowRight") {
      video.currentTime = Math.min(
        video.currentTime + 10,
        video.duration || video.currentTime + 10
      );
    }

    if (event.code === "ArrowLeft") {
      video.currentTime = Math.max(
        video.currentTime - 10,
        0
      );
    }

    if (event.code === "ArrowUp") {
      event.preventDefault();
      video.volume = Math.min(video.volume + 0.1, 1);
    }

    if (event.code === "ArrowDown") {
      event.preventDefault();
      video.volume = Math.max(video.volume - 0.1, 0);
    }
  };

  window.addEventListener("keydown", handleKeyDown);

  return () => {
    window.removeEventListener("keydown", handleKeyDown);
  };
}, []);

  useEffect(() => {
    const video = videoRef.current;

    if (!video || !hlsUrl) return;

    let hls;

    const onLoadedMetadata = () => {
      if (initialPosition > 0 && initialPosition < video.duration) {
        video.currentTime = initialPosition;
      }

      setDuration(video.duration || 0);
    };

    const onTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      setDuration(video.duration || 0);
    };

    const onWaiting = () => setIsBuffering(true);
    const onPlaying = () => setIsBuffering(false);

    video.addEventListener("loadedmetadata", onLoadedMetadata);
    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("waiting", onWaiting);
    video.addEventListener("playing", onPlaying);

    if (Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        startLevel: -1,
      });

      hlsRef.current = hls;

      hls.loadSource(hlsUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
        setLevels(data.levels);
        setError("");
      });

      hls.on(Hls.Events.ERROR, (_, data) => {
        if (!data.fatal) return;

        if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
          hls.startLoad();
        } else if (
          data.type === Hls.ErrorTypes.MEDIA_ERROR
        ) {
          hls.recoverMediaError();
        } else {
          setError("Unable to play this video. Please try again.");
          hls.destroy();
        }
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      // Native HLS support, commonly available in Safari.
      video.src = hlsUrl;
    } else {
      setError("Your browser does not support HLS playback.");
    }

    return () => {
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("waiting", onWaiting);
      video.removeEventListener("playing", onPlaying);

      if (hls) {
        hls.destroy();
      }

      hlsRef.current = null;
    };
  }, [hlsUrl, initialPosition]);

  useEffect(() => {
    if (!onProgress) return;

    progressTimer.current = setInterval(() => {
      const video = videoRef.current;

      if (
        video &&
        Number.isFinite(video.duration) &&
        video.duration > 0
      ) {
        onProgress({
          position: Math.floor(video.currentTime),
          duration: Math.floor(video.duration),
        });
      }
    }, 10000);

    return () => clearInterval(progressTimer.current);
  }, [onProgress]);

  const changeQuality = (level) => {
    setSelectedLevel(level);

    if (hlsRef.current) {
      hlsRef.current.currentLevel = level;
    }
    // -1 means automatic quality selection in hls.js.
    // Native HLS quality selection is controlled by the browser.
  };

  const changeSpeed = (value) => {
    setSpeed(value);

    if (videoRef.current) {
      videoRef.current.playbackRate = value;
    }
  };

  const changeSubtitle = (subtitleId) => {
    setSelectedSubtitle(subtitleId);

    const video = videoRef.current;
    if (!video) return;

    Array.from(video.textTracks).forEach((track) => {
      track.mode = "disabled";
    });

    if (subtitleId) {
      const trackElement = video.querySelector(
        `track[data-subtitle-id="${subtitleId}"]`
      );

      if (trackElement && trackElement.track) {
        trackElement.track.mode = "showing";
      }
    }
  };

  const skipIntro = () => {
    if (videoRef.current && introEnd > introStart) {
      videoRef.current.currentTime = introEnd;
    }
  };

  const seek = (event) => {
    if (videoRef.current) {
      videoRef.current.currentTime = Number(event.target.value);
    }
  };

  const toggleFullscreen = async () => {
    const video = videoRef.current;

    if (!video) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await video.requestFullscreen();
      }
    } catch {
      setError("Fullscreen is not available.");
    }
  };

  const togglePictureInPicture = async () => {
    const video = videoRef.current;

    if (!video || !document.pictureInPictureEnabled) return;

    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await video.requestPictureInPicture();
      }
    } catch {
      setError("Picture-in-Picture is not available.");
    }
  };

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds)) return "00:00";

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remaining = Math.floor(seconds % 60);

    return hours > 0
      ? `${hours}:${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`
      : `${minutes}:${String(remaining).padStart(2, "0")}`;
  };

  const handleEnded = () => {
    if (onProgress && duration > 0) {
      onProgress({
        position: Math.floor(duration),
        duration: Math.floor(duration),
      });
    }

    onEnded?.();
  };

  return (
    <div className="w-full overflow-hidden rounded-xl bg-black text-white">
      {title && (
        <div className="px-4 py-3 font-semibold">
          {title}
        </div>
      )}

      <div className="relative">
        <video
          ref={videoRef}
          className="aspect-video max-h-[75vh] w-full bg-black object-contain"
          controls={false}
          playsInline
          onEnded={handleEnded}
        >
          {subtitles.map((subtitle) => (
            <track
              key={subtitle.id}
              data-subtitle-id={subtitle.id}
              kind="subtitles"
              src={subtitle.file_url}
              srcLang={subtitle.language}
              label={subtitle.label}
            />
          ))}
        </video>

        {isBuffering && !error && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <p>Loading video...</p>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80 p-4 text-center text-red-400">
            {error}
          </div>
        )}

        {introEnd > introStart &&
          currentTime >= introStart &&
          currentTime < introEnd && (
            <div className="absolute bottom-20 right-4">
              <SkipIntro onSkip={skipIntro} />
            </div>
          )}
      </div>

      <div className="space-y-3 p-4">
        <input
          type="range"
          min="0"
          max={duration || 0}
          step="1"
          value={Math.min(currentTime, duration || 0)}
          onChange={seek}
          className="w-full accent-red-600"
          aria-label="Seek video"
        />

        <div className="flex justify-between text-sm text-gray-300">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              const video = videoRef.current;
              if (!video) return;

              if (video.paused) {
                video.play().catch(() => {
                  setError("Unable to start playback.");
                });
              } else {
                video.pause();
              }
            }}
            className="rounded bg-gray-800 px-4 py-2"
          >
            Play / Pause
          </button>

          <QualitySelector
            levels={levels}
            selectedLevel={selectedLevel}
            onChange={changeQuality}
          />

          <PlaybackSpeed
            value={speed}
            onChange={changeSpeed}
          />

          <SubtitleSelector
            subtitles={subtitles}
            selectedSubtitle={selectedSubtitle}
            onChange={changeSubtitle}
          />

          <button
            onClick={togglePictureInPicture}
            className="rounded bg-gray-800 px-3 py-2"
          >
            PiP
          </button>

          <button
            onClick={toggleFullscreen}
            className="rounded bg-gray-800 px-3 py-2"
          >
            Fullscreen
          </button>
        </div>
      </div>
    </div>
  );
}
