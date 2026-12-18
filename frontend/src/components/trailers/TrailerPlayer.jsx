
import React, { useEffect } from "react";

export default function TrailerPlayer({ trailer, onClose }) {
  useEffect(() => {
    if (!trailer) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [trailer, onClose]);

  if (!trailer?.key) return null;

  const embedUrl =
    `https://www.youtube-nocookie.com/embed/${encodeURIComponent(
      trailer.key
    )}?autoplay=1&rel=0`;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/95 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Trailer player"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-xl font-bold text-white">
              {trailer.name}
            </h2>

            <p className="text-sm text-gray-400">
              CineWave Trailer
            </p>
          </div>

          <button
            onClick={onClose}
            className="shrink-0 rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
            aria-label="Close trailer"
          >
            ✕ Close
          </button>
        </div>

        <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
          <iframe
            key={trailer.key}
            className="h-full w-full"
            src={embedUrl}
            title={trailer.name || "CineWave Trailer"}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}
