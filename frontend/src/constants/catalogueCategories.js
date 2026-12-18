const suggestedCategories = [
  "Nollywood",
  "Animation",
  "Action",
  "Adventure",
  "Comedy",
  "Crime",
  "Drama",
  "Documentary",
  "Family",
  "Fantasy",
  "History",
  "Horror",
  "Music",
  "Mystery",
  "Romance",
  "SCI-FI",
  "Thriller",
  "War",
  "Western",
];

export function getCategoryOptions(categories) {
  return [
    ...suggestedCategories.map((name) => {
      const existingCategory = categories.find(
        (category) => category.name.toLowerCase() === name.toLowerCase()
      );
      return existingCategory
        ? { id: String(existingCategory.id), name: existingCategory.name }
        : { id: `new:${name}`, name };
    }),
    ...categories
      .filter(
        (category) =>
          !suggestedCategories.some(
            (name) => name.toLowerCase() === category.name.toLowerCase()
          )
      )
      .map((category) => ({
        id: String(category.id),
        name: category.name,
      })),
  ];
}

function normalizeCategoryName(name) {
  const normalized = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  const aliases = {
    actionadventure: "action",
    kids: "family",
    scififantasy: "scifi",
    sciencefiction: "scifi",
    warpolitics: "war",
  };

  return aliases[normalized] || normalized;
}

export function getTmdbCategoryOption(genres, categoryOptions) {
  const genreNames = (genres || [])
    .map((genre) => genre.name)
    .filter(Boolean);

  for (const genreName of genreNames) {
    const match = categoryOptions.find(
      (option) =>
        normalizeCategoryName(option.name) ===
        normalizeCategoryName(genreName)
    );
    if (match) return match;
  }

  return genreNames.length
    ? { id: `new:${genreNames[0]}`, name: genreNames[0] }
    : null;
}

export default suggestedCategories;
