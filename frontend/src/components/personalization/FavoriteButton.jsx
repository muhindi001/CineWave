import { useState } from "react";
import personalizationService from "../../services/personalizationService";

export default function FavoriteButton({
  contentType,
  contentId,
  initialFavorite = false,
}) {
  const [isFavorite, setIsFavorite] = useState(initialFavorite);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    if (loading) return;

    setLoading(true);

    try {
      const response =
        await personalizationService.toggleFavorite(
          contentType,
          contentId
        );

      setIsFavorite(response.data.is_favorite);
    } catch (error) {
      console.error("Could not update favorite:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={loading}
      aria-pressed={isFavorite}
      className={`rounded-lg px-4 py-2 font-medium ${
        isFavorite
          ? "bg-red-600 text-white"
          : "bg-gray-800 text-white hover:bg-gray-700"
      }`}
    >
      {loading
        ? "Updating..."
        : isFavorite
          ? "♥ Favorited"
          : "♡ Add to Favorites"}
    </button>
  );
}