import { useEffect, useState } from "react";

import personalizationService from "../../services/personalizationService";
import ContentCard from "../../components/personalization/ContentCard";

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    personalizationService.getFavorites()
      .then(({ data }) => {
        setFavorites(data.results || data);
      })
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="p-6 text-white">Loading favorites...</p>;
  }

  return (
    <main className="p-6 text-white">
      <h1 className="mb-6 text-2xl font-bold">My Favorites</h1>

      {!favorites.length ? (
        <p className="text-gray-400">
          You have not added any favorites yet.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
          {favorites.map((favorite) => {
            const isMovie = favorite.content_type === "movie";

            return (
              <ContentCard
                key={favorite.id}
                item={{
                  ...favorite,
                  id: isMovie ? favorite.movie : favorite.series,
                }}
                contentType={favorite.content_type}
              />
            );
          })}
        </div>
      )}
    </main>
  );
}