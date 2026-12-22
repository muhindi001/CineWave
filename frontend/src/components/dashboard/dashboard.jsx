import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ChevronRight,
  Globe2,
  Heart,
  Menu,
  Search,
  UserRound,
  X,
} from "lucide-react";

import DashboardMenu from "./manu";
import Brand from "../layout/Brand";
import ContinueWatching from "../streaming/ContinueWatching";
import TrailerHoverPreview from "../trailers/TrailerHoverPreview";
import { useAuth } from "../../context/AuthContext";
import catalogueService from "../../services/catalogueService";
import personalizationService from "../../services/personalizationService";

const categoryColors = [
  "from-rose-900 via-red-800 to-orange-500",
  "from-indigo-950 via-blue-800 to-cyan-500",
  "from-emerald-950 via-teal-700 to-lime-500",
  "from-violet-950 via-purple-800 to-pink-500",
  "from-amber-950 via-orange-700 to-yellow-400",
];

const popularCategoryNames = [
  "Western TV",
  "Anime",
  "K-Drama",
  "C-Drama",
  "Thai-Drama",
];

const movieGenres = [
  "Nollywood",
  "Animation",
  "Action",
  "Adventure",
  "Comedy",
  "Crime",
  "Fantasy",
  "Horror",
  "Romance",
  "SCI-FI",
].map((name) => ({ id: null, name }));

const tvGenres = [
  "K-Drama",
  "C-Drama",
  "SouthAfrica",
  "Action",
  "Comedy",
  "Crime",
  "Fantasy",
  "Horror",
  "Romance",
  "SCI-FI",
].map((name) => ({ id: null, name }));

const animeGenres = ["Endub", "Adventure", "Fantasy", "Action", "Romance"].map(
  (name) => ({ id: null, name })
);

function getResults(data) {
  return Array.isArray(data) ? data : data?.results || [];
}

function normalizeGenre(name) {
  const normalized = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  return normalized === "sciencefiction" ? "scifi" : normalized;
}

function getItemLabels(item, genreNames, categoryNames) {
  return [
    ...(item.genre_details || []).map((genre) => genre.name),
    ...(item.genres || []).map((id) => genreNames.get(id)),
    ...(item.category_details || []).map((category) => category.name),
    ...(item.categories || []).map((id) => categoryNames.get(id)),
  ].filter(Boolean);
}

function getCategoryPoster(category, movies, series) {
  if (category.image) return category.image;

  const matchingItem = [...movies, ...series].find((item) => {
    if (item.categories?.includes(category.id)) return true;
    return item.category_details?.some((detail) => detail.id === category.id);
  });

  return matchingItem?.poster || matchingItem?.poster_url || matchingItem?.thumbnail || null;
}

function sortPopularCategories(categories) {
  return [...categories].sort((a, b) => {
    const aIndex = popularCategoryNames.findIndex(
      (name) => name.toLowerCase() === a.name.toLowerCase()
    );
    const bIndex = popularCategoryNames.findIndex(
      (name) => name.toLowerCase() === b.name.toLowerCase()
    );

    if (aIndex === -1 && bIndex === -1) return a.name.localeCompare(b.name);
    if (aIndex === -1) return 1;
    if (bIndex === -1) return -1;
    return aIndex - bIndex;
  });
}

function isAnimeItem(item, genreNames, categoryNames) {
  if (item.home_placement) {
    return item.home_placement === "trending_anime";
  }

  return getItemLabels(item, genreNames, categoryNames).some((label) => {
    const normalized = normalizeGenre(label);
    return normalized.includes("anime") || normalized.includes("animation");
  });
}

function filterAnimeItems(items, selectedGenre, genreNames, categoryNames) {
  if (!selectedGenre) return items;

  return items.filter((item) => {
    const labels = getItemLabels(item, genreNames, categoryNames).map(
      normalizeGenre
    );

    if (selectedGenre.name === "Endub") {
      return (
        item.is_dubbed === true ||
        item.dubbed === true ||
        [item.language, item.audio_language, item.audioLanguage]
          .filter(Boolean)
          .some((language) => /english|en\b/i.test(language)) ||
        labels.some((label) => label.includes("dub") || label === "english")
      );
    }

    return labels.includes(normalizeGenre(selectedGenre.name));
  });
}

function isWesternMovie(item, genreNames, categoryNames) {
  const country = (item.country || "").toLowerCase();
  const westernCountry =
    /\b(united states|united kingdom|great britain|usa|u\.s\.a\.?|u\.s\.?|uk|canada|australia|new zealand|ireland|france|germany|spain|italy|netherlands|sweden|norway|denmark|finland|belgium|switzerland|austria|portugal|poland)\b/i.test(country);
  const labels = getItemLabels(item, genreNames, categoryNames).map(
    normalizeGenre
  );

  return (
    westernCountry ||
    labels.includes("hollywood") ||
    labels.includes("western") ||
    (!country && /english/i.test(item.language || ""))
  );
}

function isKDramaSeries(item, genreNames, categoryNames) {
  const labels = getItemLabels(item, genreNames, categoryNames).map(
    normalizeGenre
  );
  const origin = normalizeGenre(
    `${item.country || ""} ${item.language || ""}`
  );

  return (
    labels.some(
      (label) =>
        label.includes("kdrama") ||
        label.includes("korean") ||
        label.includes("southkorea")
    ) ||
    origin.includes("korean") ||
    origin.includes("southkorea")
  );
}

function isCDramaSeries(item, genreNames, categoryNames) {
  const labels = getItemLabels(item, genreNames, categoryNames).map(
    normalizeGenre
  );
  const origin = normalizeGenre(
    `${item.country || ""} ${item.language || ""}`
  );

  return (
    labels.some(
      (label) =>
        label.includes("cdrama") ||
        label.includes("chinese") ||
        label.includes("china") ||
        label.includes("hongkong") ||
        label.includes("taiwan")
    ) ||
    origin.includes("chinese") ||
    origin.includes("china") ||
    origin.includes("hongkong") ||
    origin.includes("taiwan")
  );
}

function filterCatalogueItems(
  items,
  { selectedGenre, selectedCategory, search, genreNames }
) {
  return items.filter((item) => {
    if (item.status && item.status !== "published") return false;
    if (selectedGenre) {
      const genreLabels = [
        ...(item.genre_details || []).map((genre) => genre.name),
        ...(item.genres || []).map((id) => genreNames.get(id)),
      ].filter(Boolean);
      const matchingGenreId =
        selectedGenre.id != null &&
        (item.genres?.includes(selectedGenre.id) ||
          item.genre_details?.some(
            (genre) => genre.id === selectedGenre.id
          ));
      const matchingGenreName = genreLabels.some(
        (name) =>
          normalizeGenre(name) === normalizeGenre(selectedGenre.name)
      );
      const isNollywood =
        normalizeGenre(selectedGenre.name) === "nollywood" &&
        /nigeria|nigerian/i.test(
          `${item.country || ""} ${item.language || ""}`
        );
      const countryLabel = normalizeGenre(item.country || "");
      const regionMatches =
        (normalizeGenre(selectedGenre.name) === "southafrica" &&
          countryLabel.includes("southafrica")) ||
        (normalizeGenre(selectedGenre.name) === "kdrama" &&
          countryLabel.includes("korea")) ||
        (normalizeGenre(selectedGenre.name) === "cdrama" &&
          countryLabel.includes("china"));

      if (
        !matchingGenreId &&
        !matchingGenreName &&
        !isNollywood &&
        !regionMatches
      ) {
        return false;
      }
    }
    if (
      selectedCategory &&
      !item.categories?.includes(selectedCategory.id) &&
      !item.category_details?.some(
        (category) => category.id === selectedCategory.id
      )
    ) {
      return false;
    }
    if (search.trim()) {
      const query = search.trim().toLowerCase();
      const searchableText = [
        item.title,
        item.description,
        ...(item.genre_details || []).map((genre) => genre.name),
        ...(item.genres || []).map((id) => genreNames.get(id)),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!searchableText.includes(query)) return false;
    }
    return true;
  });
}

function ContentCard({ item, type, genreNames, grid = false }) {
  const [imageError, setImageError] = useState(false);
  const poster = item.poster || item.poster_url || item.thumbnail;
  const contentType = item.contentType || type;
  const detailUrl =
    contentType === "movie" ? `/movies/${item.id}` : `/series/${item.id}`;
  const genre =
    item.genre_details?.[0]?.name ||
    genreNames.get(item.genres?.[0]) ||
    item.category_details?.[0]?.name ||
    "CineWave";

  return (
    <Link
      to={detailUrl}
      className={`group overflow-hidden rounded-md bg-[#202124] transition hover:-translate-y-0.5 hover:bg-[#292a2d] ${
        grid ? "w-full min-w-0" : "w-[clamp(165px,11.4vw,246px)] shrink-0"
      }`}
    >
      <TrailerHoverPreview
        item={item}
        mediaType={contentType === "movie" ? "movie" : "tv"}
      >
        <div className="relative aspect-[5/7] overflow-hidden bg-gradient-to-br from-slate-800 via-slate-700 to-red-900">
          {poster && !imageError && (
            <img
              src={poster}
              alt={item.title}
              loading="lazy"
              onError={() => setImageError(true)}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          )}
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/90 via-black/30 to-transparent px-2 pb-2 pt-10">
            <span className="text-[11px] font-medium text-gray-200">
              {genre}
            </span>
            <span className="text-xs font-bold text-amber-300">
              ★ {item.rating ?? "—"}
            </span>
          </div>
        </div>
      </TrailerHoverPreview>
      <div className="p-2">
        <p className="truncate text-xs font-semibold text-gray-100 sm:text-[13px]">
          {item.title}
        </p>
        <p className="mt-1 truncate text-[10px] text-gray-500">
          {item.release_year || item.release_date?.slice(0, 4) ||
            item.first_air_date?.slice(0, 4) || "CineWave"}
          {" · "}
          {genre}
        </p>
      </div>
    </Link>
  );
}

function SearchResultItem({
  item,
  type,
  index,
  genreNames,
  categoryNames,
  onSelect,
}) {
  const poster = item.poster || item.poster_url || item.thumbnail;
  const year =
    item.release_year ||
    item.release_date?.slice(0, 4) ||
    item.first_air_date?.slice(0, 4);
  const labels =
    getItemLabels(item, genreNames, categoryNames).slice(0, 3).join(" · ") ||
    "CineWave";

  return (
    <Link
      to={type === "movie" ? `/movies/${item.id}` : `/series/${item.id}`}
      onClick={onSelect}
      className="flex min-w-0 items-center gap-3 rounded-lg p-2 transition hover:bg-white/[0.07]"
    >
      <div className="relative h-[92px] w-16 shrink-0 overflow-hidden rounded bg-white/10">
        {poster && (
          <img
            src={poster}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover"
          />
        )}
        <span className="absolute left-1 top-1 rounded bg-pink-600 px-1.5 py-0.5 text-xs font-bold text-white">
          {index + 1}
        </span>
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-white sm:text-base">
          {item.title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-gray-400">
          <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold">
            {type === "movie" ? "MOVIE" : "TV"}
          </span>
          <span className="font-semibold text-amber-300">
            ★ {item.rating ?? "—"}
          </span>
          {year && <span>{year}</span>}
        </div>
        <p className="mt-1 truncate text-xs text-gray-400">{labels}</p>
      </div>
    </Link>
  );
}

function ContentRail({
  id,
  title,
  type,
  items,
  genres,
  genreOptions,
  selectedGenre,
  onGenreSelect,
  genreNames,
  prominent = false,
  loading = false,
  error = "",
  showGenreOptions = true,
  showMore = true,
}) {
  const railRef = useRef(null);
  const options = genreOptions || genres.slice(0, 8);

  const isSelected = (genre) =>
    selectedGenre?.id != null
      ? selectedGenre.id === genre.id
      : selectedGenre?.name === genre.name;

  return (
    <section id={id} className="w-full scroll-mt-20">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-4 sm:gap-5">
          <h2
            className={`shrink-0 font-bold tracking-tight text-white ${
              prominent ? "text-xl sm:text-[26px]" : "text-base sm:text-lg"
            }`}
          >
            {title}
          </h2>
          {showGenreOptions && (
            <div className="scrollbar-hide flex min-w-0 gap-1.5 overflow-x-auto pb-1 sm:gap-2">
              <button
                type="button"
                onClick={() => onGenreSelect(null)}
                className={`shrink-0 rounded-full transition ${
                  prominent
                    ? "px-4 py-2 text-sm sm:px-5"
                    : "px-3 py-1 text-[10px]"
                } ${
                  !selectedGenre
                    ? "bg-emerald-500/20 font-semibold text-emerald-300"
                    : "bg-white/[0.06] text-gray-400 hover:text-white"
                }`}
              >
                All
              </button>
              {options.map((genre) => (
                <button
                  key={genre.id ?? genre.name}
                  type="button"
                  onClick={() =>
                    onGenreSelect(isSelected(genre) ? null : genre)
                  }
                  className={`shrink-0 rounded-full transition ${
                    prominent
                      ? "px-4 py-2 text-sm sm:px-5"
                      : "px-3 py-1 text-[10px]"
                  } ${
                    isSelected(genre)
                      ? "bg-emerald-500/20 font-semibold text-emerald-300"
                      : "bg-white/[0.06] text-gray-400 hover:text-white"
                  }`}
                >
                  {genre.name}
                </button>
              ))}
            </div>
          )}
        </div>
        {showMore && (
          <Link
            to={type === "movie" ? "/movies" : "/series"}
            className="flex shrink-0 items-center gap-1 text-[11px] text-gray-400 transition hover:text-white"
          >
            More <ChevronRight size={14} />
          </Link>
        )}
      </div>

      {loading ? (
        <p className="rounded-lg border border-white/[0.07] bg-white/[0.025] px-4 py-6 text-sm text-gray-400">
          Loading {type === "movie" ? "movies" : "TV shows"}...
        </p>
      ) : error ? (
        <p role="alert" className="rounded-lg border border-red-500/20 bg-red-500/[0.08] px-4 py-6 text-sm text-red-300">
          {error}
        </p>
      ) : items.length ? (
        <div className="relative">
          <div
            ref={railRef}
            className="scrollbar-hide flex gap-3 overflow-x-auto"
          >
            {items.map((item) => (
              <ContentCard
                key={`${item.contentType || type}-${item.id}`}
                item={item}
                type={type}
                genreNames={genreNames}
              />
            ))}
          </div>
          <button
            type="button"
            aria-label={`Scroll ${title} right`}
            onClick={() =>
              railRef.current?.scrollBy({ left: 500, behavior: "smooth" })
            }
            className="absolute right-1 top-1/3 flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-black/70 text-white shadow-lg transition hover:bg-black"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      ) : (
        <p className="rounded-lg border border-white/[0.07] bg-white/[0.025] px-4 py-6 text-sm text-gray-500">
          No {type === "movie" ? "movies" : "TV shows"} match these filters.
        </p>
      )}
    </section>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTab, setSearchTab] = useState("movie");
  const [searchResults, setSearchResults] = useState({
    movies: [],
    series: [],
  });
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [selectedMovieGenre, setSelectedMovieGenre] = useState(null);
  const [selectedTvGenre, setSelectedTvGenre] = useState(null);
  const [selectedAnimeGenre, setSelectedAnimeGenre] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [catalogue, setCatalogue] = useState({
    movies: [],
    series: [],
    genres: [],
    categories: [],
  });
  const [recommendations, setRecommendations] = useState({
    movies: [],
    series: [],
  });
  const [recommendationsLoading, setRecommendationsLoading] = useState(true);
  const [recommendationsError, setRecommendationsError] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    Promise.all([
      catalogueService.getMovies({ ordering: "-rating" }),
      catalogueService.getSeries({ ordering: "-created_at" }),
      catalogueService.getGenres(),
      catalogueService.getCategories(),
    ])
      .then(([movies, series, genres, categories]) => {
        if (!active) return;
        setCatalogue({
          movies: getResults(movies),
          series: getResults(series),
          genres: getResults(genres),
          categories: getResults(categories),
        });
      })
      .catch(() => {
        if (active) {
          setError("Unable to load the catalogue. Please refresh to try again.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!location.hash || loading) return;
    const sectionId = decodeURIComponent(location.hash.slice(1));
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
    });
  }, [location.hash, loading]);

  useEffect(() => {
    if (!searchOpen) return undefined;

    const query = search.trim();
    setSearchError("");

    if (!query) {
      setSearchLoading(false);
      return undefined;
    }

    let active = true;
    setSearchLoading(true);
    const timeout = setTimeout(() => {
      Promise.all([
        catalogueService.getMovies({
          search: query,
          ordering: "-rating",
        }),
        catalogueService.getSeries({
          search: query,
          ordering: "-created_at",
        }),
      ])
        .then(([movies, series]) => {
          if (!active) return;
          setSearchResults({
            movies: getResults(movies).slice(0, 10),
            series: getResults(series).slice(0, 10),
          });
        })
        .catch(() => {
          if (active) {
            setSearchError("Search results could not be loaded.");
          }
        })
        .finally(() => {
          if (active) setSearchLoading(false);
        });
    }, 250);

    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [search, searchOpen]);

  useEffect(() => {
    let active = true;

    personalizationService
      .getRecommendations()
      .then(({ data }) => {
        if (!active) return;
        setRecommendations({
          movies: Array.isArray(data?.movies) ? data.movies : [],
          series: Array.isArray(data?.series) ? data.series : [],
        });
      })
      .catch(() => {
        if (active) {
          setRecommendationsError(
            "Unable to load recommendations right now."
          );
        }
      })
      .finally(() => {
        if (active) setRecommendationsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const genreNames = useMemo(
    () => new Map(catalogue.genres.map((genre) => [genre.id, genre.name])),
    [catalogue.genres]
  );
  const categoryNames = useMemo(
    () =>
      new Map(catalogue.categories.map((category) => [category.id, category.name])),
    [catalogue.categories]
  );

  const trendingMovieCatalogue = useMemo(
    () =>
      catalogue.movies.filter(
        (item) =>
          !item.home_placement ||
          item.home_placement === "trending_movie" ||
          item.home_placement === "trending_and_recommended"
      ),
    [catalogue.movies]
  );
  const trendingTvCatalogue = useMemo(
    () =>
      catalogue.series.filter(
        (item) => !item.home_placement || item.home_placement === "trending_tv"
      ),
    [catalogue.series]
  );

  const movies = useMemo(
    () =>
      filterCatalogueItems(trendingMovieCatalogue, {
        selectedGenre: selectedMovieGenre,
        selectedCategory,
        search,
        genreNames,
      }).slice(0, 24),
    [
      trendingMovieCatalogue,
      selectedMovieGenre,
      selectedCategory,
      search,
      genreNames,
    ]
  );
  const series = useMemo(
    () =>
      filterCatalogueItems(trendingTvCatalogue, {
        selectedGenre: selectedTvGenre,
        selectedCategory,
        search,
        genreNames,
      }).slice(0, 24),
    [
      trendingTvCatalogue,
      selectedTvGenre,
      selectedCategory,
      search,
      genreNames,
    ]
  );
  const recentlyUpdated = useMemo(
    () =>
      filterCatalogueItems(catalogue.movies, {
        selectedGenre: selectedMovieGenre,
        selectedCategory,
        search,
        genreNames,
      })
        .slice()
        .sort(
          (left, right) =>
            new Date(right.updated_at || right.created_at || 0) -
            new Date(left.updated_at || left.created_at || 0)
        )
        .slice(0, 12),
    [
      catalogue.movies,
      selectedMovieGenre,
      selectedCategory,
      search,
      genreNames,
    ]
  );
  const animeSeries = useMemo(() => {
    const animeCatalogue = catalogue.series.filter((item) =>
      isAnimeItem(item, genreNames, categoryNames)
    );
    const searchAndCategoryFiltered = filterCatalogueItems(animeCatalogue, {
      selectedGenre: null,
      selectedCategory,
      search,
      genreNames,
    });

    return filterAnimeItems(
      searchAndCategoryFiltered,
      selectedAnimeGenre,
      genreNames,
      categoryNames
    ).slice(0, 24);
  }, [
    catalogue.series,
    genreNames,
    categoryNames,
    selectedCategory,
    search,
    selectedAnimeGenre,
  ]);
  const animeMovies = useMemo(() => {
    const animeCatalogue = catalogue.movies.filter((item) =>
      isAnimeItem(item, genreNames, categoryNames)
    );
    const searchAndCategoryFiltered = filterCatalogueItems(animeCatalogue, {
      selectedGenre: null,
      selectedCategory,
      search,
      genreNames,
    });

    return filterAnimeItems(
      searchAndCategoryFiltered,
      selectedAnimeGenre,
      genreNames,
      categoryNames
    ).slice(0, 24);
  }, [
    catalogue.movies,
    genreNames,
    categoryNames,
    selectedCategory,
    search,
    selectedAnimeGenre,
  ]);
  const animeItems = useMemo(
    () => [
      ...animeMovies.map((item) => ({ ...item, contentType: "movie" })),
      ...animeSeries.map((item) => ({ ...item, contentType: "series" })),
    ],
    [animeMovies, animeSeries]
  );
  const westernMovies = useMemo(() => {
    const westernCatalogue = catalogue.movies.filter((item) => {
      if (item.home_placement) return item.home_placement === "western_movie";
      return isWesternMovie(item, genreNames, categoryNames);
    });

    return filterCatalogueItems(westernCatalogue, {
      selectedGenre: null,
      selectedCategory,
      search,
      genreNames,
    }).slice(0, 24);
  }, [
    catalogue.movies,
    genreNames,
    categoryNames,
    selectedCategory,
    search,
  ]);
  const kDramaSeries = useMemo(() => {
    const kDramaCatalogue = catalogue.series.filter((item) => {
      if (item.home_placement) return item.home_placement === "k_drama";
      return isKDramaSeries(item, genreNames, categoryNames);
    });

    return filterCatalogueItems(kDramaCatalogue, {
      selectedGenre: null,
      selectedCategory,
      search,
      genreNames,
    }).slice(0, 24);
  }, [
    catalogue.series,
    genreNames,
    categoryNames,
    selectedCategory,
    search,
  ]);
  const cDramaSeries = useMemo(() => {
    const cDramaCatalogue = catalogue.series.filter((item) => {
      if (item.home_placement) return item.home_placement === "c_drama";
      return isCDramaSeries(item, genreNames, categoryNames);
    });

    return filterCatalogueItems(cDramaCatalogue, {
      selectedGenre: null,
      selectedCategory,
      search,
      genreNames,
    }).slice(0, 24);
  }, [
    catalogue.series,
    genreNames,
    categoryNames,
    selectedCategory,
    search,
  ]);
  const recommendedItems = useMemo(
    () =>
      [
        ...recommendations.movies.map((item) => ({
          item,
          type: "movie",
        })),
        ...recommendations.series.map((item) => ({
          item,
          type: "series",
        })),
      ].filter(({ item }) => {
        if (!search.trim()) return true;
        const query = search.trim().toLowerCase();
        return `${item.title || ""} ${item.description || ""}`
          .toLowerCase()
          .includes(query);
      }),
    [recommendations, search]
  );
  const activeSearchResults = search.trim()
    ? searchResults[searchTab === "movie" ? "movies" : "series"]
    : (
        searchTab === "movie"
          ? catalogue.movies
          : catalogue.series
      ).slice(0, 10);
  const name = user?.first_name || user?.username || "CineWave member";

  const chooseGenre = (genre) => {
    setSelectedMovieGenre(genre);
    setSelectedTvGenre(genre);
    setSelectedAnimeGenre(null);
    setSelectedCategory(null);
    setMenuOpen(false);
    document.getElementById("trending-movies")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#101114] text-white">
      <header className="sticky top-0 z-50 grid h-14 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-white/[0.08] bg-[#111215]/95 px-3 backdrop-blur sm:gap-5 sm:px-5">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            aria-label="Open navigation menu"
            className="rounded-md p-1.5 text-gray-300 hover:bg-white/10 lg:hidden"
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={21} />
          </button>

          <Brand
            to="/dashboard"
            className="text-lg font-bold text-white"
            logoSrc="/cinewave-logo.svg"
            logoClassName="h-10 w-10"
          >
            MovieBox
          </Brand>
        </div>

        <label className="mx-auto flex h-9 w-full min-w-0 max-w-2xl items-center gap-2 rounded bg-[#393a3d] px-3 text-gray-300">
          <Search size={16} className="shrink-0" />
          <input
            type="search"
            value={search}
            onFocus={() => setSearchOpen(true)}
            onChange={(event) => {
              setSearch(event.target.value);
              setSearchOpen(true);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") setSearchOpen(false);
            }}
            placeholder="Search movies / TV shows"
            aria-label="Search movies and TV shows"
            className="w-full bg-transparent text-xs text-white outline-none placeholder:text-gray-400"
          />
          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setSearch("");
                setSearchOpen(true);
              }}
            >
              <X size={15} />
            </button>
          )}
        </label>

        <div className="flex shrink-0 items-center justify-end gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => scrollTo("watch-history")}
            className="hidden shrink-0 items-center gap-1.5 text-xs font-medium text-gray-300 hover:text-white md:flex"
          >
            <span className="text-base" aria-hidden="true">◴</span>
            Watch history
          </button>
          <Link
            to="/profile/favorites"
            className="hidden shrink-0 items-center gap-1.5 rounded-full bg-amber-200 px-3 py-1.5 text-xs font-semibold text-gray-900 transition hover:bg-amber-100 sm:flex"
          >
            <Heart size={14} />
            Favorites
          </Link>
          <Link
            to="/profile"
            className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#393a3d] text-gray-200 hover:bg-[#505155]"
            aria-label={`Open ${name}'s profile`}
          >
            {user?.profile_picture ? (
              <img
                src={user.profile_picture}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <UserRound size={17} />
            )}
          </Link>
          <div className="hidden shrink-0 items-center gap-1.5 xl:flex">
            <span className="text-xs text-gray-300">ENGLISH</span>
            <Globe2 size={16} className="text-gray-400" />
          </div>
        </div>
      </header>

      {searchOpen && (
        <>
          <button
            type="button"
            aria-label="Close search results"
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 z-40 bg-black/45"
          />
          <section
            role="dialog"
            aria-label="Search results"
            className="fixed left-2 right-2 top-16 z-[60] mx-auto max-h-[calc(100vh_-_5rem)] max-w-[1060px] overflow-hidden rounded-xl border border-white/10 bg-[#25262a]/95 shadow-2xl backdrop-blur"
          >
            <div className="flex gap-8 border-b border-white/10 px-5 pt-3">
              {[
                { id: "movie", label: "Movie" },
                { id: "series", label: "Series" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={searchTab === tab.id}
                  onClick={() => setSearchTab(tab.id)}
                  className={`border-b-2 px-1 pb-3 text-sm font-semibold transition ${
                    searchTab === tab.id
                      ? "border-pink-500 text-white"
                      : "border-transparent text-gray-400 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {searchLoading || (!search.trim() && loading) ? (
              <p className="px-5 py-8 text-center text-sm text-gray-400">
                Searching...
              </p>
            ) : searchError ? (
              <p role="alert" className="px-5 py-8 text-center text-sm text-red-300">
                {searchError}
              </p>
            ) : activeSearchResults.length ? (
              <div
                role="tabpanel"
                className="grid max-h-[calc(100vh_-_10rem)] grid-cols-1 gap-x-5 gap-y-1 overflow-y-auto p-3 md:grid-cols-2 sm:p-4"
              >
                {activeSearchResults.map((item, index) => (
                  <SearchResultItem
                    key={`${searchTab}-${item.id}`}
                    item={item}
                    type={searchTab}
                    index={index}
                    genreNames={genreNames}
                    categoryNames={categoryNames}
                    onSelect={() => setSearchOpen(false)}
                  />
                ))}
              </div>
            ) : (
              <p className="px-5 py-8 text-center text-sm text-gray-400">
                No {searchTab === "movie" ? "movies" : "series"} found.
              </p>
            )}
          </section>
        </>
      )}

      <div className="fixed inset-y-14 left-0 z-30 hidden lg:block">
        <DashboardMenu
          genres={catalogue.genres}
          onGenreSelect={chooseGenre}
          hideBrand
        />
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            className="absolute inset-0 bg-black/70"
            onClick={() => setMenuOpen(false)}
          />
          <div className="relative mt-14 h-[calc(100%-3.5rem)] w-[190px]">
            <button
              type="button"
              aria-label="Close navigation menu"
              className="absolute right-2 top-2 z-10 rounded p-1.5 text-gray-300 hover:bg-white/10"
              onClick={() => setMenuOpen(false)}
            >
              <X size={18} />
            </button>
            <DashboardMenu
              genres={catalogue.genres}
              onGenreSelect={chooseGenre}
              onNavigate={() => setMenuOpen(false)}
              hideBrand
            />
          </div>
        </div>
      )}

      <div className="min-w-0 lg:ml-[190px]">
        <div className="mx-auto max-w-[1700px] space-y-6 px-3 py-5 sm:px-5 sm:py-6">
          {(selectedMovieGenre ||
            selectedTvGenre ||
            selectedAnimeGenre ||
            selectedCategory ||
            search) && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-gray-400">
              <span>Showing filtered titles</span>
              {selectedMovieGenre && (
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-white">
                  Movies: {selectedMovieGenre.name}
                </span>
              )}
              {selectedTvGenre && (
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-white">
                  TV: {selectedTvGenre.name}
                </span>
              )}
              {selectedAnimeGenre && (
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-white">
                  Anime: {selectedAnimeGenre.name}
                </span>
              )}
              {selectedCategory && (
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-white">
                  {selectedCategory.name}
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedMovieGenre(null);
                  setSelectedTvGenre(null);
                  setSelectedAnimeGenre(null);
                  setSelectedCategory(null);
                }}
                className="ml-1 text-cyan-300 hover:text-cyan-200"
              >
                Clear filters
              </button>
            </div>
          )}

          <div className="flex w-full flex-col gap-10">
            <ContentRail
              id="trending-movies"
              title="Trending Movie"
              type="movie"
              items={movies}
              genres={catalogue.genres}
              genreOptions={movieGenres}
              selectedGenre={selectedMovieGenre}
              onGenreSelect={(genre) => {
                setSelectedMovieGenre(genre);
                setSelectedCategory(null);
              }}
              genreNames={genreNames}
              prominent
              loading={loading}
              error={error}
            />
            <ContentRail
              id="trending-tv"
              title="Trending TV"
              type="series"
              items={series}
              genres={catalogue.genres}
              genreOptions={tvGenres}
              selectedGenre={selectedTvGenre}
              onGenreSelect={(genre) => {
                setSelectedTvGenre(genre);
                setSelectedCategory(null);
              }}
              genreNames={genreNames}
              prominent
              loading={loading}
              error={error}
            />
            <ContentRail
              id="trending-anime"
              title="Trending Anime"
              type="series"
              items={animeItems}
              genres={catalogue.genres}
              genreOptions={animeGenres}
              selectedGenre={selectedAnimeGenre}
              onGenreSelect={(genre) => {
                setSelectedAnimeGenre(genre);
                setSelectedCategory(null);
              }}
              genreNames={genreNames}
              prominent
              loading={loading}
              error={error}
            />
            <ContentRail
              id="western-movies"
              title="Western Movie"
              type="movie"
              items={westernMovies}
              genres={catalogue.genres}
              genreNames={genreNames}
              prominent
              loading={loading}
              error={error}
              showGenreOptions={false}
              showMore={false}
            />
            <ContentRail
              id="k-drama"
              title="K-Drama"
              type="series"
              items={kDramaSeries}
              genres={catalogue.genres}
              genreNames={genreNames}
              prominent
              loading={loading}
              error={error}
              showGenreOptions={false}
              showMore={false}
            />
            <ContentRail
              id="c-drama"
              title="C-Drama"
              type="series"
              items={cDramaSeries}
              genres={catalogue.genres}
              genreNames={genreNames}
              prominent
              loading={loading}
              error={error}
              showGenreOptions={false}
              showMore={false}
            />
          </div>

          <section id="recommended-for-you" className="scroll-mt-20">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold tracking-tight text-white sm:text-[26px]">
                Recommended for You
              </h2>
              <div className="flex shrink-0 items-center">
                <Link
                  to="/profile/recommendations"
                  className="flex items-center gap-1 text-[11px] text-gray-400 transition hover:text-white"
                >
                  More <ChevronRight size={14} />
                </Link>
              </div>
            </div>
            {recommendationsLoading ? (
              <p className="rounded-lg border border-white/[0.07] bg-white/[0.025] px-4 py-6 text-sm text-gray-400">
                Loading recommendations...
              </p>
            ) : recommendationsError ? (
              <p
                role="alert"
                className="rounded-lg border border-red-500/20 bg-red-500/[0.08] px-4 py-6 text-sm text-red-300"
              >
                {recommendationsError}
              </p>
            ) : recommendedItems.length ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7">
                {recommendedItems.map(({ item, type }) => (
                  <ContentCard
                    key={`${type}-${item.id}`}
                    item={item}
                    type={type}
                    genreNames={genreNames}
                    grid
                  />
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-white/[0.07] bg-white/[0.025] px-4 py-6 text-sm text-gray-500">
                No recommendations are available yet.
              </p>
            )}
          </section>

          {!loading && !error && (
            <>
              <ContentRail
                id="recently-updated"
                title="Recently Updated"
                type="movie"
                items={recentlyUpdated}
                genres={catalogue.genres}
                selectedGenre={selectedMovieGenre}
                onGenreSelect={(genre) => {
                  setSelectedMovieGenre(genre);
                  setSelectedCategory(null);
                }}
                genreNames={genreNames}
              />

              <section id="popular-categories" className="scroll-mt-20">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-base font-bold tracking-tight text-white sm:text-lg">
                    Popular Categories
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(null)}
                    className="text-[11px] text-gray-400 hover:text-white"
                  >
                    {selectedCategory ? "Clear" : "Explore"}
                  </button>
                </div>
                {catalogue.categories.length ? (
                  <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
                    {sortPopularCategories(catalogue.categories).slice(0, 5).map((category, index) => (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(
                            selectedCategory?.id === category.id
                              ? null
                              : category
                          );
                          setSelectedMovieGenre(null);
                          setSelectedTvGenre(null);
                          setSelectedAnimeGenre(null);
                        }}
                        className={`group flex min-w-0 flex-col items-center text-center transition ${
                          selectedCategory?.id === category.id
                            ? "scale-[1.02]"
                            : ""
                        }`}
                      >
                        <span className={`relative block h-36 w-full max-w-32 overflow-hidden rounded-md bg-gradient-to-br ${
                          categoryColors[index % categoryColors.length]
                        } shadow-md ring-1 ring-white/10 transition duration-300 group-hover:-translate-y-1 group-hover:ring-white/30 sm:h-40 sm:max-w-36`}>
                          {getCategoryPoster(category, catalogue.movies, catalogue.series) && (
                            <img
                              src={getCategoryPoster(category, catalogue.movies, catalogue.series)}
                              alt=""
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          )}
                          <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                        </span>
                        <span className="mt-3 text-sm font-semibold text-white sm:text-base">
                          {category.name}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">
                    Categories will appear here when available.
                  </p>
                )}
              </section>

              <section id="watch-history" className="scroll-mt-20">
                <ContinueWatching />
              </section>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
