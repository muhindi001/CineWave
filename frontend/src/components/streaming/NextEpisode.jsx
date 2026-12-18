import { Link } from "react-router-dom";

export default function NextEpisode({ episode }) {
  if (!episode) return null;

  return (
    <div className="mt-4 rounded-lg bg-gray-900 p-4 text-white">
      <h3 className="font-semibold">Next Episode</h3>

      <p className="mt-1 text-gray-400">
        {episode.title}
      </p>

      <Link
        to={`/watch/episode/${episode.id}`}
        className="mt-3 inline-block rounded bg-red-600 px-4 py-2"
      >
        Watch Next
      </Link>
    </div>
  );
}