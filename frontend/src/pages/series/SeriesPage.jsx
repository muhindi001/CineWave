
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronRight, Film, House, Menu, Tv, X } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import SeriesGrid from "../../components/series/SeriesGrid";
import DashboardMenu from "../../components/dashboard/manu";
import catalogueService from "../../services/catalogueService";
import personalizationService from "../../services/personalizationService";
import TrailerHoverPreview from "../../components/trailers/TrailerHoverPreview";
import {
  libraryFilterOptions,
  matchesLibraryCountry,
  matchesLibraryGenre,
  matchesLibraryLanguage,
  matchesLibraryYear,
  seriesLibrarySortOptions,
} from "../../constants/libraryFilters";

function getSeriesLabels(series) {
  return [
    ...(series.genre_details || []).map((genre) => genre.name),
    ...(series.category_details || []).map((category) => category.name),
  ].filter(Boolean);
}

function getCatalogueSeriesLabels(series, genreNames) {
  return [
    ...(series.genre_details || []).map((genre) => genre.name),
    ...(series.genres || []).map((id) => genreNames.get(id)),
    ...(series.category_details || []).map((category) => category.name),
  ].filter(Boolean);
}

function getResults(data) {
  return Array.isArray(data) ? data : data?.results || [];
}

function normalizeLabel(label) {
  return label.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function SeriesRailCard({ series, genreNames, grid = false }) {
  const [imageError, setImageError] = useState(false);
  const poster = series.poster || series.poster_url || series.thumbnail;
  const genre =
    getCatalogueSeriesLabels(series, genreNames)[0] || "TV Series";

  return (
    <Link
      to={`/series/${series.id}`}
      className={`group overflow-hidden rounded-md bg-[#202124] transition hover:-translate-y-0.5 hover:bg-[#292a2d] ${
        grid ? "w-full min-w-0" : "w-[clamp(145px,11.4vw,210px)] shrink-0"
      }`}
    >
      <TrailerHoverPreview item={series} mediaType="tv">
        <div className="relative aspect-[5/7] overflow-hidden bg-gradient-to-br from-slate-800 via-slate-700 to-cyan-950">
          {poster && !imageError && (
            <img
              src={poster}
              alt={series.title}
              loading="lazy"
              onError={() => setImageError(true)}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          )}
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/90 via-black/30 to-transparent px-2 pb-2 pt-10">
            <span className="text-[11px] font-medium text-gray-200">{genre}</span>
            <span className="text-xs font-bold text-amber-300">
              ★ {series.rating ?? "—"}
            </span>
          </div>
        </div>
      </TrailerHoverPreview>
      <div className="p-2">
        <p className="truncate text-xs font-semibold text-gray-100 sm:text-[13px]">
          {series.title}
        </p>
        <p className="mt-1 truncate text-[10px] text-gray-500">
          {series.release_year || "—"}
          {" · "}
          {series.country || genre}
        </p>
      </div>
    </Link>
  );
}

function SeriesRail({ title, series, genreNames }) {
  const [expanded, setExpanded] = useState(false);
  const railRef = useRef(null);

  if (!series.length) return null;

  return (
    <section className="mb-7">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-base font-bold tracking-tight text-white sm:text-lg">
          {title}
        </h2>
        <button
          type="button"
          onClick={() => setExpanded((current) => !current)}
          className="flex shrink-0 items-center gap-1 text-[11px] text-gray-400 transition hover:text-white"
        >
          {expanded ? "Less" : "More"}
          <ChevronRight size={14} />
        </button>
      </div>
      <div className="relative">
        <div
          ref={railRef}
          className={
            expanded
              ? "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
              : "scrollbar-hide flex gap-3 overflow-x-auto"
          }
        >
          {series.map((item) => (
            <SeriesRailCard
              key={item.id}
              series={item}
              genreNames={genreNames}
              grid={expanded}
            />
          ))}
        </div>
        {!expanded && (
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
        )}
      </div>
    </section>
  );
}

function FilterRow({ label, options, value, onChange }) {
  return (
    <div className="flex items-start gap-3 py-1.5 sm:gap-5">
      <span className="w-14 shrink-0 pt-1.5 text-xs text-gray-400 sm:w-16">
        {label}
      </span>
      <div className="flex min-w-0 flex-wrap gap-x-1.5 gap-y-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
            className={`rounded px-2.5 py-1.5 text-xs transition ${
              value === option.value
                ? "bg-emerald-500/15 font-semibold text-emerald-300"
                : "text-gray-300 hover:bg-white/[0.06] hover:text-white"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const SeriesPage = () => {
  const navigate = useNavigate();
  const [series, setSeries] = useState([]);
  const [genres, setGenres] = useState([]);
  const [genreNames, setGenreNames] = useState(new Map());
  const [genreError, setGenreError] = useState("");
  const [favorites, setFavorites] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [libraryFilters, setLibraryFilters] = useState({
    genre: "",
    country: "",
    year: "",
    language: "",
    sort: "for-you",
  });
  const [page, setPage] = useState(1);
  const [next, setNext] = useState(null);
  const [previous, setPrevious] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [error, setError] = useState("");
  const [libraryError, setLibraryError] = useState("");

  useEffect(() => {
    let active = true;
    catalogueService
      .getGenres()
      .then((data) => {
        if (active) {
          const results = getResults(data);
          setGenres(results);
          setGenreNames(new Map(results.map((genre) => [genre.id, genre.name])));
        }
      })
      .catch(() => {
        if (active) setGenreError("Series genre details could not be loaded.");
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const fetchSeries = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await catalogueService.getSeries({
          search: search || undefined,
          page,
        });

        setSeries(
          Array.isArray(data) ? data : data.results || []
        );

        setNext(Array.isArray(data) ? null : data.next);
        setPrevious(
          Array.isArray(data) ? null : data.previous
        );
      } catch {
        setError("Unable to load TV series.");
      } finally {
        setLoading(false);
      }
    };

    fetchSeries();
  }, [search, page]);

  useEffect(() => {
    if (activeTab !== "library") return undefined;

    let active = true;
    setLoadingLibrary(true);
    setLibraryError("");

    personalizationService
      .getFavorites()
      .then(({ data }) => {
        if (!active) return;
        const results = Array.isArray(data) ? data : data?.results || [];
        setFavorites(
          results
            .filter(
              (favorite) =>
                favorite.content_type === "series" && favorite.series
            )
            .map((favorite) => ({
              ...favorite,
              id: favorite.series,
              favoriteId: favorite.id,
            }))
        );
      })
      .catch(() => {
        if (active) {
          setLibraryError("Unable to load your series library.");
        }
      })
      .finally(() => {
        if (active) setLoadingLibrary(false);
      });

    return () => {
      active = false;
    };
  }, [activeTab]);

  const filteredFavorites = favorites
    .filter((item) => {
      const query = search.trim().toLowerCase();
      const labels = getSeriesLabels(item);
      const year = String(item.release_year || "");
      const matchesSearch =
        !query ||
        [item.title, item.description, ...labels]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(query));
      const matchesGenre = matchesLibraryGenre(labels, libraryFilters.genre);
      const matchesCountry = matchesLibraryCountry(
        item.country,
        libraryFilters.country
      );
      const matchesYear = matchesLibraryYear(year, libraryFilters.year);
      const matchesLanguage = matchesLibraryLanguage(
        item.language,
        libraryFilters.language
      );

      return (
        matchesSearch &&
        matchesGenre &&
        matchesCountry &&
        matchesYear &&
        matchesLanguage
      );
    })
    .sort((a, b) => {
      if (libraryFilters.sort === "latest") {
        return Number(b.release_year || 0) - Number(a.release_year || 0);
      }
      if (libraryFilters.sort === "rating") {
        return Number(b.rating || 0) - Number(a.rating || 0);
      }
      if (libraryFilters.sort === "title") {
        return (a.title || "").localeCompare(b.title || "");
      }
      return 0;
    });

  const allSeries = useMemo(
    () =>
      series.filter(
        (item) =>
          (!item.status || item.status === "published") &&
          (!selectedGenre ||
            getCatalogueSeriesLabels(item, genreNames).some(
              (label) => label.toLowerCase() === selectedGenre.toLowerCase()
            ))
      ),
    [series, genreNames, selectedGenre]
  );
  const seriesRails = useMemo(() => {
    const labelsFor = (item) => getCatalogueSeriesLabels(item, genreNames);
    const matchesLabels = (item, patterns) =>
      labelsFor(item)
        .map(normalizeLabel)
        .some((label) => patterns.some((pattern) => label.includes(pattern)));
    const automatic = (placement) =>
      allSeries.filter(
        (item) => !item.home_placement || item.home_placement === placement
      );
    const automaticByLabel = (placement, patterns) =>
      allSeries.filter((item) => {
        if (item.home_placement) return item.home_placement === placement;
        return matchesLabels(item, patterns);
      });

    const westernSeries = allSeries.filter((item) => {
      const countryAndLanguage = normalizeLabel(
        `${item.country || ""} ${item.language || ""}`
      );
      return (
        matchesLabels(item, ["western", "hollywood"]) ||
        /unitedstates|unitedkingdom|canada|australia|newzealand/.test(
          countryAndLanguage
        )
      );
    });

    return [
      { title: "Trending", items: automatic("trending_tv") },
      {
        title: "K-Drama",
        items: automaticByLabel("k_drama", ["kdrama", "korean", "southkorea"]),
      },
      { title: "Western Series", items: westernSeries },
      {
        title: "C-Drama",
        items: automaticByLabel("c_drama", [
          "cdrama",
          "chinese",
          "china",
          "hongkong",
          "taiwan",
        ]),
      },
      {
        title: "Anime",
        items: automaticByLabel("trending_anime", ["anime", "animation"]),
      },
    ];
  }, [allSeries, genreNames]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-gray-950 text-white">
      <aside className="fixed inset-y-0 left-0 z-30 hidden lg:block">
        <DashboardMenu
          genres={genres}
          onGenreSelect={(genre) => {
            setSelectedGenre(genre.name);
            setActiveTab("all");
          }}
          onSectionSelect={(id) => navigate(`/dashboard#${id}`)}
        />
      </aside>

      <main className="px-5 py-5 md:px-10 md:py-10 lg:ml-[190px]">
        <nav
          aria-label="Dashboard navigation"
          className="mb-6 flex items-center gap-2 border-b border-white/10 pb-3 lg:hidden"
        >
          <button
            type="button"
            aria-label="Open dashboard menu"
            className="rounded-md p-2 text-gray-300 hover:bg-white/10"
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={18} />
          </button>
          {[
            { label: "Home", to: "/dashboard", icon: House },
            { label: "Movie", to: "/movies", icon: Film },
            { label: "TV Series", to: "/series", icon: Tv },
          ].map(({ label, to, icon: Icon }) => (
            <NavLink
              key={label}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-md px-3 py-2 text-sm transition ${
                  isActive
                    ? "bg-white/[0.12] font-semibold text-cyan-300"
                    : "text-gray-400 hover:bg-white/[0.06] hover:text-white"
                }`
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>
        {menuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              aria-label="Close dashboard menu"
              className="absolute inset-0 bg-black/70"
              onClick={() => setMenuOpen(false)}
            />
            <div className="relative h-full w-[190px]">
              <button
                type="button"
                aria-label="Close dashboard menu"
                className="absolute right-2 top-2 z-10 rounded p-1.5 text-gray-300 hover:bg-white/10"
                onClick={() => setMenuOpen(false)}
              >
                <X size={18} />
              </button>
              <DashboardMenu
                genres={genres}
                onGenreSelect={(genre) => {
                  setSelectedGenre(genre.name);
                  setActiveTab("all");
                }}
                onSectionSelect={(id) => navigate(`/dashboard#${id}`)}
                onNavigate={() => setMenuOpen(false)}
              />
            </div>
          </div>
        )}

        <div className="mb-10">
          <h1 className="text-4xl font-bold">
            Explore TV Series
          </h1>

          <p className="text-gray-400 mt-3">
            Discover your favourite television series.
          </p>
        </div>

        <div className="mb-7 flex gap-7 border-b border-white/10">
          {[
            { id: "all", label: "All" },
            { id: "library", label: "Library" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`border-b-2 pb-3 text-sm font-semibold transition ${
                activeTab === tab.id
                  ? "border-cyan-400 text-white"
                  : "border-transparent text-gray-400 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          placeholder="Search TV series..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-full md:w-1/2 bg-gray-900
                     border border-gray-700 rounded-lg
                     px-4 py-3 mb-8 outline-none
                     focus:border-cyan-500"
        />

        {activeTab === "all" && loading ? (
          <div className="text-center py-20 text-cyan-400">
            Loading TV series...
          </div>
        ) : activeTab === "all" && error ? (
          <div className="text-center py-20 text-red-400">
            {error}
          </div>
        ) : activeTab === "library" && loadingLibrary ? (
          <div className="text-center py-20 text-cyan-400">
            Loading your library...
          </div>
        ) : activeTab === "library" && libraryError ? (
          <div role="alert" className="text-center py-20 text-red-400">
            {libraryError}
          </div>
        ) : activeTab === "library" ? (
          <>
            <section className="mb-5 border-b border-white/[0.08] pb-4">
              <FilterRow
                label="Genre"
                options={libraryFilterOptions.genre}
                value={libraryFilters.genre}
                onChange={(genre) =>
                  setLibraryFilters((current) => ({ ...current, genre }))
                }
              />
              <FilterRow
                label="Country"
                options={libraryFilterOptions.country}
                value={libraryFilters.country}
                onChange={(country) =>
                  setLibraryFilters((current) => ({ ...current, country }))
                }
              />
              <FilterRow
                label="Year"
                options={libraryFilterOptions.year}
                value={libraryFilters.year}
                onChange={(year) =>
                  setLibraryFilters((current) => ({ ...current, year }))
                }
              />
              <FilterRow
                label="Language"
                options={libraryFilterOptions.language}
                value={libraryFilters.language}
                onChange={(language) =>
                  setLibraryFilters((current) => ({ ...current, language }))
                }
              />
              <FilterRow
                label="Sort by"
                options={seriesLibrarySortOptions}
                value={libraryFilters.sort}
                onChange={(sort) =>
                  setLibraryFilters((current) => ({ ...current, sort }))
                }
              />
            </section>
            {filteredFavorites.length ? (
              <SeriesGrid series={filteredFavorites} />
            ) : (
              <p className="py-16 text-center text-gray-400">
                {favorites.length
                  ? "No saved TV series match these filters."
                  : "Your library is empty. Add TV series to your favorites to find them here."}
              </p>
            )}
          </>
        ) : (
          <>
            {genreError && (
              <p role="status" className="mb-4 text-sm text-amber-300">
                {genreError}
              </p>
            )}
            {seriesRails.some((rail) => rail.items.length) ? (
              seriesRails.map((rail) => (
                <SeriesRail
                  key={rail.title}
                  title={rail.title}
                  series={rail.items}
                  genreNames={genreNames}
                />
              ))
            ) : (
              <p className="py-16 text-center text-gray-400">
                No TV series found.
              </p>
            )}
          </>
        )}

        {activeTab === "all" && !loading && !error && (
          <div className="flex justify-center gap-4 mt-10">
            <button
              disabled={!previous}
              onClick={() => setPage((p) => p - 1)}
              className="px-6 py-2 bg-gray-800 rounded-lg
                         disabled:opacity-40"
            >
              Previous
            </button>

            <span className="py-2 text-gray-400">
              Page {page}
            </span>

            <button
              disabled={!next}
              onClick={() => setPage((p) => p + 1)}
              className="px-6 py-2 bg-cyan-600 rounded-lg
                         disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default SeriesPage;
