
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import streamingService from "../../services/streamingService";

const ContinueWatching = () => {

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const loadHistory = async () => {

      try {
        const data =
          await streamingService.getContinueWatching();

        setItems(
          Array.isArray(data)
            ? data
            : data.results || []
        );

      } catch (error) {
        console.error("Unable to load watch history", error);
      } finally {
        setLoading(false);
      }

    };

    loadHistory();

  }, []);

  if (loading) {
    return (
      <p className="text-gray-400">
        Loading Continue Watching...
      </p>
    );
  }

  if (!items.length) {
    return null;
  }

  return (
    <section className="py-8">

      <h2 className="text-2xl font-bold text-white mb-6">
        Continue Watching
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-4
                      lg:grid-cols-5 gap-5">

        {items.map((item) => {

          const url = item.content_type === "movie"
            ? `/watch/${item.movie}`
            : `/watch/episode/${item.episode}`;

          const progress = item.duration
            ? Math.min(
                100,
                (item.position / item.duration) * 100
              )
            : 0;

          return (

            <Link
              key={item.id}
              to={url}
              className="bg-gray-900 rounded-xl overflow-hidden
                         border border-gray-800 hover:border-cyan-500"
            >

              <img
                src={
                  item.poster ||
                  "https://placehold.co/400x250?text=CineWave"
                }
                alt={item.content_title}
                className="w-full aspect-video object-cover"
              />

              <div className="p-3">

                <h3 className="text-white font-semibold truncate">
                  {item.content_title}
                </h3>

                <p className="text-gray-400 text-xs mt-2">
                  {Math.floor(item.position / 60)} minutes watched
                </p>

                <div className="w-full bg-gray-700 rounded-full
                                h-1.5 mt-3 overflow-hidden">

                  <div
                    className="bg-cyan-500 h-full"
                    style={{ width: `${progress}%` }}
                  />

                </div>

              </div>

            </Link>

          );

        })}

      </div>

    </section>
  );
};

export default ContinueWatching;
