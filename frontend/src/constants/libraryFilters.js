const genreLabels = [
  "Action",
  "Animation",
  "Comedy",
  "Crime",
  "Reality-TV",
  "Romance",
  "Adventure",
  "Biography",
  "Documentary",
  "Drama",
  "Family",
  "Fantasy",
  "Film-Noir",
  "Game-Show",
  "History",
  "Horror",
  "Music",
  "Musical",
  "Mystery",
  "News",
  "Sci-Fi",
  "Short",
  "Sport",
  "Talk-Show",
  "Thriller",
  "War",
  "Western",
  "Other",
];

const countryLabels = [
  "United States",
  "United Kingdom",
  "Korea",
  "Japan",
  "China",
  "India",
  "Thailand",
  "Bangladesh",
  "Egypt",
  "France",
  "Germany",
  "Indonesia",
  "Iraq",
  "Italy",
  "Ivory Coast",
  "Kenya",
  "Lebanon",
  "Mexico",
  "Morocco",
  "Nigeria",
  "Pakistan",
  "Philippines",
  "Russia",
  "Saudi Arabia",
  "South Africa",
  "Spain",
  "Syria",
  "Malaysia",
  "Turkey",
];

const languageLabels = [
  "Original Audio",
  "English dub",
  "French dub",
  "Hindi dub",
  "Bengali dub",
  "Urdu dub",
  "Punjabi dub",
  "Tamil dub",
  "Telugu dub",
  "Malayalam dub",
  "Kannada dub",
  "Arabic dub",
  "Arabic sub",
  "Tagalog dub",
  "Indonesian dub",
  "Russian dub",
  "Kurdish sub",
  "Spanish dub",
  "Spanish sub",
  "SpanishLatam sub",
];

const years = Array.from({ length: 7 }, (_, index) =>
  String(new Date().getFullYear() - index)
);

const toOptions = (labels) => [
  { value: "", label: "All" },
  ...labels.map((label) => ({ value: label, label })),
];

export const libraryFilterOptions = {
  genre: toOptions(genreLabels),
  country: toOptions([...countryLabels, "Other"]),
  year: toOptions([
    ...years,
    "2010s",
    "2000s",
    "1990s",
    "1980s",
    "Other",
  ]),
  language: toOptions(languageLabels),
  sort: [
    { value: "for-you", label: "For You" },
    { value: "latest", label: "Latest" },
    { value: "rating", label: "Rating" },
  ],
};

export const seriesLibrarySortOptions = [
  ...libraryFilterOptions.sort,
  { value: "title", label: "A-Z" },
];

const normalize = (value) =>
  String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");

const genreAliases = {
  action: ["action", "actionadventure"],
  adventure: ["adventure", "actionadventure"],
  scifi: ["scifi", "sciencefiction"],
};

const knownGenres = new Set(
  genreLabels
    .filter((label) => label !== "Other")
    .flatMap((label) => genreAliases[normalize(label)] || [normalize(label)])
);

const countryAliases = {
  unitedstates: ["unitedstates", "unitedstatesofamerica", "usa", "us"],
  unitedkingdom: ["unitedkingdom", "greatbritain", "uk", "gb"],
  korea: ["korea", "southkorea", "republicofkorea"],
  ivorycoast: ["ivorycoast", "cotedivoire"],
};

const knownCountries = new Set(
  countryLabels.map((label) => normalize(label))
);

function countryKey(value) {
  const normalized = normalize(value);
  return (
    Object.entries(countryAliases).find(([, aliases]) =>
      aliases.includes(normalized)
    )?.[0] || normalized
  );
}

export function matchesLibraryGenre(labels, selectedGenre) {
  if (!selectedGenre) return true;
  const normalizedSelection = normalize(selectedGenre);
  const candidates = Array.isArray(labels) ? labels : [];

  if (normalizedSelection === "other") {
    return (
      candidates.length === 0 ||
      candidates.some((label) => !knownGenres.has(normalize(label)))
    );
  }

  const aliases = genreAliases[normalizedSelection] || [normalizedSelection];
  return candidates.some((label) => aliases.includes(normalize(label)));
}

export function matchesLibraryCountry(country, selectedCountry) {
  if (!selectedCountry) return true;
  const parts = String(country || "")
    .split(/[,;/|]/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (selectedCountry === "Other") {
    return (
      parts.length === 0 ||
      parts.some((part) => !knownCountries.has(countryKey(part)))
    );
  }

  const selectedKey = countryKey(selectedCountry);
  return parts.some((part) => countryKey(part) === selectedKey);
}

export function matchesLibraryYear(value, selectedYear) {
  if (!selectedYear) return true;
  const yearMatch = String(value || "").match(/\d{4}/);
  const year = yearMatch ? Number(yearMatch[0]) : null;

  if (selectedYear === "Other") {
    return !year || year < 1980 || year > new Date().getFullYear();
  }
  if (selectedYear.endsWith("s")) {
    const decadeStart = Number(selectedYear.slice(0, -1));
    return year >= decadeStart && year < decadeStart + 10;
  }
  return year === Number(selectedYear);
}

const languageAliases = {
  english: ["english", "en"],
  french: ["french", "fr"],
  hindi: ["hindi", "hi"],
  bengali: ["bengali", "bn"],
  urdu: ["urdu", "ur"],
  punjabi: ["punjabi", "pa"],
  tamil: ["tamil", "ta"],
  telugu: ["telugu", "te"],
  malayalam: ["malayalam", "ml"],
  kannada: ["kannada", "kn"],
  arabic: ["arabic", "ar"],
  tagalog: ["tagalog", "tl"],
  indonesian: ["indonesian", "id"],
  russian: ["russian", "ru"],
  kurdish: ["kurdish", "ku"],
  spanish: ["spanish", "es", "es419"],
};

export function matchesLibraryLanguage(language, selectedLanguage) {
  if (!selectedLanguage) return true;
  const normalizedLanguage = normalize(language);
  if (selectedLanguage === "Original Audio") return Boolean(normalizedLanguage);

  const languageTokens = String(language || "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map(normalize);
  const languageName = selectedLanguage
    .replace(/\s+(dub|sub)$/i, "")
    .replace(/latam$/i, "");
  const aliases = languageAliases[normalize(languageName)] || [
    normalize(languageName),
  ];
  return aliases.some((alias) =>
    languageTokens.some((token) => token === alias || token.startsWith(alias))
  );
}
