import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import personalizationService from "../services/personalizationService";
import RecommendationSection from "../components/personalization/RecommendationSection";
import ContentCard from "../components/personalization/ContentCard";
import ContinueWatching from "../components/streaming/ContinueWatching";

export default function HomePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    personalizationService.getPersonalizedHome()
      .then(({ data }) => setData(data))
      .catch((error) => console.error("Home page error:", error))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-8 text-white">
        Loading CineWave...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-white">
        Unable to load your home page. Please try again.
      </div>
    );
  }

  const profile = data.profile;

  return (
    <main className="min-h-screen space-y-10 bg-gray-950 p-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {profile.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt="Profile"
              className="h-14 w-14 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-700 text-xl text-white">
              {profile.username?.charAt(0).toUpperCase()}
            </div>
          )}

          <div>
            <h1 className="text-2xl font-bold text-white">
              Welcome back,{" "}
              {profile.display_name || profile.username}
            </h1>

            <p className="text-gray-400">
              Discover something to watch.
            </p>
          </div>
        </div>

        <Link
          to="/profile"
          className="rounded-lg bg-gray-800 px-5 py-3 text-white hover:bg-gray-700"
        >
          My Profile
        </Link>
      </section>

      <section>
        <ContinueWatching />
      </section>

      <RecommendationSection
        title="Recommended Movies"
        items={data.recommendations.movies}
        contentType="movie"
      />

      <RecommendationSection
        title="Recommended TV Series"
        items={data.recommendations.series}
        contentType="series"
      />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">
            Your Favorites
          </h2>

          <Link
            to="/profile/favorites"
            className="text-sm text-red-400"
          >
            View All
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {data.favorites.map((favorite) => {
            const type = favorite.content_type;

            return (
              <ContentCard
                key={favorite.id}
                item={{
                  ...favorite,
                  id: type === "movie"
                    ? favorite.movie
                    : favorite.series,
                }}
                contentType={type}
              />
            );
          })}
        </div>

        {!data.favorites.length && (
          <p className="text-gray-400">
            Add movies and series to your favorites to see them here.
          </p>
        )}
      </section>

      <div className="pb-8">
        <Link
          to="/profile/recommendations"
          className="rounded-lg bg-red-600 px-5 py-3 text-white"
        >
          Explore More Recommendations
        </Link>
      </div>
    </main>
  );
}