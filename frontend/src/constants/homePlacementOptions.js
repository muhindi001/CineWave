export const movieHomePlacementOptions = [
  { value: "", label: "Automatic placement" },
  { value: "trending_movie", label: "Trending Movie" },
  { value: "trending_anime", label: "Trending Anime" },
  {
    value: "trending_and_recommended",
    label: "Trending Movie and Recommended",
  },
  { value: "western_movie", label: "Western Movie" },
  { value: "recommended", label: "Recommended for You" },
];

export const seriesHomePlacementOptions = [
  { value: "", label: "Automatic placement" },
  { value: "trending_tv", label: "Trending TV" },
  { value: "trending_anime", label: "Trending Anime" },
  { value: "k_drama", label: "K-Drama" },
  { value: "c_drama", label: "C-Drama" },
  { value: "recommended", label: "Recommended for You" },
];

export const homePlacementLabels = Object.fromEntries(
  [...movieHomePlacementOptions, ...seriesHomePlacementOptions]
    .map(({ value, label }) => [value, label])
);
