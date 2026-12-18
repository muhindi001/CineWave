import { useEffect, useState } from "react";

import personalizationService from "../../services/personalizationService";
import RecommendationSection from "../../components/personalization/RecommendationSection";

export default function RecommendationsPage() {
  const [data, setData] = useState({
    movies: [],
    series: [],
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    personalizationService.getRecommendations()
      .then(({ data }) => setData(data))
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="p-6 text-white">Loading recommendations...</p>;
  }

  return (
    <main className="space-y-10 p-6">
      <h1 className="text-2xl font-bold text-white">
        Recommended for You
      </h1>

      <RecommendationSection
        title="Recommended Movies"
        items={data.movies}
        contentType="movie"
      />

      <RecommendationSection
        title="Recommended TV Series"
        items={data.series}
        contentType="series"
      />

      {!data.movies.length && !data.series.length && (
        <p className="text-gray-400">
          No recommendations available yet.
        </p>
      )}
    </main>
  );
}