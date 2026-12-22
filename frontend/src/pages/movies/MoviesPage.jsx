import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Film,
  House,
  Menu,
  Search,
  Tv,
  X,
} from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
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
} from "../../constants/libraryFilters";

const getResults = (response) =>
  Array.isArray(response) ? response : response?.results || [];

const getMovieLabels = (movie) => [
  ...(movie.genre_details || []).map((genre) => genre.name),
  ...(movie.category_details || []).map((category) => category.name),
].filter(Boolean);

function MovieTile({ movie, grid = false }) {
  const [imageFailed, setImageFailed] = useState(false);
  const poster = movie.poster || movie.poster_url || movie.thumbnail;
  const year =
    movie.release_date?.slice(0, 4) || movie.release_year || "—";
  const category =
    movie.genre_details?.[0]?.name ||
    movie.category_details?.[0]?.name ||
    "Movie";

  return (
    <Link
      to={`/movies/${movie.id}`}
      className={`group overflow-hidden rounded-lg bg-[#1a1b20] text-white transition hover:-translate-y-1 hover:ring-1 hover:ring-cyan-400 ${
        grid ? "w-full min-w-0" : "w-[148px] shrink-0 sm:w-[164px]"
      }`}
    >
      <TrailerHoverPreview item={movie} mediaType="movie">
        <div className="relative aspect-[2/3] overflow-hidden bg-gray-800">
          {poster && !imageFailed ? (
            <img
              src={poster}
              alt={movie.title}
              loading="lazy"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center px-3 text-center text-sm text-gray-400">
              {movie.title}
            </div>
          )}
          <span className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-1 text-xs font-semibold text-amber-300">
            ★ {movie.rating ?? "—"}
          </span>
        </div>
      </TrailerHoverPreview>
      <div className="p-3">
        <h3 className="truncate text-sm font-semibold group-hover:text-cyan-300">
          {movie.title}
        </h3>
        <p className="mt-1 truncate text-xs text-gray-400">
          {year} <span className="px-1 text-gray-600">·</span>{" "}
          {movie.country || category}
        </p>
        <p className="mt-1 truncate text-xs text-gray-500">{category}</p>
      </div>
    </Link>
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

function MovieSection({ title, movies }) {
  const [page, setPage] = useState(0);
  const pageSize = 6;

  if (!movies.length) return null;

  const pageCount = Math.ceil(movies.length / pageSize);
  const currentPage = Math.min(page, pageCount - 1);
  const visibleMovies = movies.slice(
    currentPage * pageSize,
    (currentPage + 1) * pageSize
  );

  return (
    <section className="mb-9">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-white sm:text-xl">{title}</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={`Previous ${title} movies`}
            disabled={currentPage === 0}
            onClick={() => setPage(currentPage - 1)}
            className="rounded-full border border-white/10 p-2 text-gray-300 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={17} />
          </button>
          <button
            type="button"
            aria-label={`Next ${title} movies`}
            disabled={currentPage >= pageCount - 1}
            onClick={() => setPage(currentPage + 1)}
            className="rounded-full border border-white/10 p-2 text-gray-300 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {visibleMovies.map((movie) => (
          <MovieTile key={movie.id} movie={movie} grid />
        ))}
      </div>
    </section>
  );
}

export default function MoviesPage() {
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [genres, setGenres] = useState([]);
  const [categories, setCategories] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [libraryFilters, setLibraryFilters] = useState({
    genre: "",
    country: "",
    year: "",
    language: "",
    sort: "for-you",
  });
  const [loading, setLoading] = useState(true);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [libraryError, setLibraryError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);

  useEffect(() => {
    let active = true;

    catalogueService
      .getMovies({ page: 1, ordering: "-rating" })
      .then((data) => {
        if (!active) return;
        setMovies(getResults(data));
        setHasNext(!Array.isArray(data) && Boolean(data.next));
      })
      .catch(() => {
        if (active) setError("Unable to load movies. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    catalogueService
      .getCategories()
      .then((data) => {
        if (active) setCategories(getResults(data));
      })
      .catch(() => {
        if (active) {
          setCategories([]);
          setCategoryError("Movie categories could not be loaded.");
        }
      });

    catalogueService
      .getGenres()
      .then((data) => {
        if (active) setGenres(getResults(data));
      })
      .catch(() => {
        if (active) setError("Unable to load movie genres.");
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (activeTab !== "library") return undefined;

    let active = true;
    setLoadingLibrary(true);
    setLibraryError("");

    personalizationService
      .getFavorites()
      .then(({ data }) => {
        if (!active) return;
        setFavorites(
          getResults(data)
            .filter((favorite) => favorite.content_type === "movie" && favorite.movie)
            .map((favorite) => ({
              ...favorite,
              id: favorite.movie,
              favoriteId: favorite.id,
            }))
        );
      })
      .catch(() => {
        if (active) {
          setLibraryError("Unable to load your library. Please try again.");
        }
      })
      .finally(() => {
        if (active) setLoadingLibrary(false);
      });

    return () => {
      active = false;
    };
  }, [activeTab]);

  const filteredMovies = useMemo(() => {
    const query = search.trim().toLowerCase();

    return movies.filter((movie) => {
      const matchesSearch =
        !query ||
        [movie.title, movie.description, movie.country, ...getMovieLabels(movie)]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(query));
      const matchesCategory =
        !category ||
        movie.categories?.some((id) => String(id) === category) ||
        movie.category_details?.some((item) => String(item.id) === category);
      const matchesGenre =
        !selectedGenre ||
        getMovieLabels(movie).some(
          (label) => label.toLowerCase() === selectedGenre.toLowerCase()
        );

      return matchesSearch && matchesCategory && matchesGenre;
    });
  }, [movies, search, category, selectedGenre]);

  const filteredFavorites = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = favorites.filter((movie) => {
      const year = String(
        movie.release_date?.slice(0, 4) || movie.release_year || ""
      );
      const labels = getMovieLabels(movie);
      const matchesSearch =
        !query ||
        [movie.title, movie.description, movie.country, movie.language, ...labels]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(query));
      const matchesGenre = matchesLibraryGenre(labels, libraryFilters.genre);
      const matchesCountry = matchesLibraryCountry(
        movie.country,
        libraryFilters.country
      );
      const matchesYear = matchesLibraryYear(year, libraryFilters.year);
      const matchesLanguage = matchesLibraryLanguage(
        movie.language,
        libraryFilters.language
      );

      return (
        matchesSearch &&
        matchesGenre &&
        matchesCountry &&
        matchesYear &&
        matchesLanguage
      );
    });

    if (libraryFilters.sort === "latest") {
      return [...filtered].sort((a, b) =>
        String(b.release_date || b.release_year || "").localeCompare(
          String(a.release_date || a.release_year || "")
        )
      );
    }
    if (libraryFilters.sort === "rating") {
      return [...filtered].sort(
        (a, b) => Number(b.rating || 0) - Number(a.rating || 0)
      );
    }
    return filtered;
  }, [favorites, search, libraryFilters]);

  const sections = useMemo(() => {
    const labels = [
      ...new Set(
        filteredMovies
          .flatMap(getMovieLabels)
          .map((label) => label.trim())
          .filter(Boolean)
      ),
    ];

    return labels.map((label) => ({
      label,
      movies: filteredMovies.filter((movie) =>
        getMovieLabels(movie).some(
          (movieLabel) => movieLabel.toLowerCase() === label.toLowerCase()
        )
      ),
    }));
  }, [filteredMovies]);

  const loadMore = async () => {
    const nextPage = page + 1;
    setLoadingMore(true);
    setError("");

    try {
      const data = await catalogueService.getMovies({
        page: nextPage,
        ordering: "-rating",
      });
      setMovies((current) => [...current, ...getResults(data)]);
      setPage(nextPage);
      setHasNext(!Array.isArray(data) && Boolean(data.next));
    } catch {
      setError("Unable to load more movies. Please try again.");
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#111216] text-white">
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

      <main className="px-4 py-5 sm:px-7 sm:py-8 lg:ml-[190px] lg:px-10">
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

      <header className="mb-7">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Movies</h1>
        <p className="mt-2 text-sm text-gray-400">
          Discover your next favorite movie.
        </p>
      </header>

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

      <div className="mb-8 flex flex-col gap-3 sm:flex-row">
        <label className="relative block flex-1">
          <Search
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
          />
          <input
            type="search"
            placeholder="Search movies..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full rounded-lg border border-white/10 bg-[#1a1b20] py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-gray-500 focus:border-cyan-500"
          />
        </label>
        {activeTab === "all" && (
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="rounded-lg border border-white/10 bg-[#1a1b20] px-4 py-3 text-sm text-gray-200 outline-none focus:border-cyan-500"
          >
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {categoryError && activeTab === "all" && (
        <p role="status" className="-mt-5 mb-6 text-sm text-amber-300">
          {categoryError}
        </p>
      )}

      {error && (
        <p role="alert" className="mb-6 rounded-lg bg-red-950/50 p-4 text-sm text-red-300">
          {error}
        </p>
      )}

      {loading ? (
        <p className="py-16 text-center text-gray-400">Loading movies...</p>
      ) : activeTab === "library" ? (
        loadingLibrary ? (
          <p className="py-16 text-center text-gray-400">Loading your library...</p>
        ) : libraryError ? (
          <p role="alert" className="py-16 text-center text-red-300">{libraryError}</p>
        ) : (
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
                options={libraryFilterOptions.sort}
                value={libraryFilters.sort}
                onChange={(sort) =>
                  setLibraryFilters((current) => ({ ...current, sort }))
                }
              />
            </section>
            {filteredFavorites.length ? (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
                {filteredFavorites.map((movie) => (
                  <MovieTile
                    key={movie.favoriteId}
                    movie={movie}
                    grid
                  />
                ))}
              </div>
            ) : (
              <p className="py-16 text-center text-gray-400">
                No saved movies match these filters.
              </p>
            )}
          </>
        )
      ) : filteredMovies.length ? (
        <>
          <MovieSection title="Trending" movies={filteredMovies} />
          {sections.map((section) => (
            <MovieSection
              key={section.label}
              title={section.label}
              movies={section.movies}
            />
          ))}
          {hasNext && (
            <div className="flex justify-center py-4">
              <button
                type="button"
                disabled={loadingMore}
                onClick={loadMore}
                className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-cyan-400 disabled:cursor-wait disabled:opacity-60"
              >
                {loadingMore ? "Loading..." : "Load more movies"}
              </button>
            </div>
          )}
        </>
      ) : (
        <p className="py-16 text-center text-gray-400">
          No movies match your search.
        </p>
      )}
      </main>
    </div>
  );
}
