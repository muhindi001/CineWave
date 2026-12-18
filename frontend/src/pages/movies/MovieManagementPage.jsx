import { useCallback, useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { ArrowLeft, Film, Pencil, Plus, Trash2, X } from "lucide-react";

import ConfirmActionModal from "../../components/ConfirmActionModal";
import { useAuth } from "../../context/AuthContext";
import catalogueService from "../../services/catalogueService";
import {
  getCategoryOptions,
  getTmdbCategoryOption,
} from "../../constants/catalogueCategories";
import {
  homePlacementLabels,
  movieHomePlacementOptions,
} from "../../constants/homePlacementOptions";

const emptyMovie = {
  title: "",
  description: "",
  release_date: "",
  rating: "0",
  category: "",
  status: "published",
  home_placement: "trending_and_recommended",
};

const inputClass =
  "mt-1 w-full rounded-lg border border-white/10 bg-[#15171b] px-3 py-2.5 text-sm text-white outline-none transition focus:border-cyan-400";

function getResults(data) {
  return Array.isArray(data) ? data : data?.results || [];
}

function getErrorMessage(error) {
  const data = error.response?.data;
  if (typeof data === "string") return data;
  if (data?.detail || data?.error) return data.detail || data.error;
  if (data && typeof data === "object") {
    return Object.entries(data)
      .map(([field, messages]) =>
        `${field}: ${Array.isArray(messages) ? messages.join(" ") : messages}`
      )
      .join(" ");
  }
  return error.message || "The movie could not be saved. Please try again.";
}

export default function MovieManagementPage() {
  const { user } = useAuth();
  const isMovieAdmin =
    user?.role === "admin" || user?.is_staff || user?.is_superuser;
  const [movies, setMovies] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);
  const [loading, setLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);
  const [editingMovie, setEditingMovie] = useState(null);
  const [form, setForm] = useState(emptyMovie);
  const [tmdbId, setTmdbId] = useState("");
  const [tmdbLoading, setTmdbLoading] = useState(false);
  const [posterFile, setPosterFile] = useState(null);
  const [posterPreview, setPosterPreview] = useState("");

  const loadMovies = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await catalogueService.getMovies({ page });
      setMovies(getResults(data));
      setHasNext(!Array.isArray(data) && Boolean(data.next));
      setHasPrevious(!Array.isArray(data) && Boolean(data.previous));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    if (!isMovieAdmin) return undefined;

    let active = true;
    catalogueService
      .getCategories()
      .then((data) => {
        if (active) setCategories(getResults(data));
      })
      .catch((requestError) => {
        if (active) setCategoriesError(getErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setCategoriesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isMovieAdmin]);

  useEffect(() => {
    if (isMovieAdmin) loadMovies();
  }, [isMovieAdmin, loadMovies]);

  const categoryOptions = getCategoryOptions(categories);

  if (!isMovieAdmin) return <Navigate to="/dashboard" replace />;

  const startEditing = (movie) => {
    setEditingMovie(movie);
    setForm({
      title: movie.title || "",
      description: movie.description || "",
      release_date: movie.release_date || "",
      rating: String(movie.rating ?? "0"),
      category: String(movie.categories?.[0] || ""),
      status: movie.status || "draft",
      home_placement: movie.home_placement || "",
    });
    setTmdbId(movie.tmdb_id ? String(movie.tmdb_id) : "");
    setPosterPreview(movie.poster || "");
    setPosterFile(null);
    setError("");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setEditingMovie(null);
    setForm(emptyMovie);
    setTmdbId("");
    setPosterPreview("");
    setPosterFile(null);
  };

  const handleTmdbLookup = async () => {
    const normalizedId = tmdbId.trim();
    if (!/^\d+$/.test(normalizedId) || Number(normalizedId) <= 0) {
      setError("Enter a valid TMDB movie ID.");
      return;
    }

    setTmdbLoading(true);
    setError("");
    setNotice("");
    try {
      const movie = await catalogueService.getMovieTmdbDetails(normalizedId);
      const tmdbCategory = getTmdbCategoryOption(
        movie.genres,
        categoryOptions
      );
      setForm((current) => ({
        ...current,
        title: movie.title || current.title,
        description: movie.overview || current.description,
        release_date: movie.release_date || current.release_date,
        rating:
          movie.rating != null ? String(movie.rating) : current.rating,
        category: tmdbCategory?.id || current.category,
      }));
      setPosterPreview(movie.poster || editingMovie?.poster || "");
      setNotice(
        `TMDB movie details loaded.${tmdbCategory ? ` Category set to ${tmdbCategory.name}.` : ""} ${
          movie.poster
            ? "Its poster will be saved with the movie."
            : "No poster is available for this movie."
        }`
      );
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setTmdbLoading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    const movieData = new FormData();
    movieData.append("title", form.title.trim());
    movieData.append("description", form.description.trim());
    movieData.append("release_date", form.release_date);
    movieData.append("rating", form.rating);
    movieData.append("status", form.status);
    movieData.append("home_placement", form.home_placement);
    if (tmdbId.trim()) movieData.append("tmdb_id", tmdbId.trim());
    if (posterFile) movieData.append("poster", posterFile);

    try {
      let categoryId = form.category;
      if (categoryId.startsWith("new:")) {
        const category = await catalogueService.createCategory(
          categoryId.slice("new:".length)
        );
        if (!category.id) {
          throw new Error("The new category response did not include an ID.");
        }
        categoryId = String(category.id);
        setCategories((current) => [...current, category]);
      }
      movieData.append("categories", categoryId);

      if (editingMovie) {
        await catalogueService.updateMovie(editingMovie.id, movieData);
        setNotice("Movie updated.");
      } else {
        await catalogueService.createMovie(movieData);
        setNotice("Movie added.");
      }
      resetForm();
      if (page !== 1) setPage(1);
      else await loadMovies();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (movie) => {
    setDeletingId(movie.id);
    setError("");
    setNotice("");
    try {
      await catalogueService.deleteMovie(movie.id);
      setNotice(`"${movie.title}" was deleted.`);
      if (movies.length === 1 && page > 1) setPage((current) => current - 1);
      else await loadMovies();
      if (editingMovie?.id === movie.id) resetForm();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setDeletingId(null);
      setPendingAction(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#101114] px-4 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <Link
            to="/dashboard"
            className="mb-5 inline-flex items-center gap-2 rounded-md text-sm text-gray-400 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to dashboard
          </Link>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-300">
              <Film size={22} />
            </span>
            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">Movie management</h1>
              <p className="mt-1 text-sm text-gray-400">
                Add, update, and remove movies from the catalogue.
              </p>
            </div>
          </div>
        </header>

        {(error || categoriesError) && (
          <div role="alert" className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error || `Unable to load categories: ${categoriesError}`}
          </div>
        )}
        {notice && (
          <div role="status" className="mb-5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            {notice}
          </div>
        )}

        <section className="mb-8 rounded-xl border border-white/[0.08] bg-[#191a1e] p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              {editingMovie ? `Edit ${editingMovie.title}` : "Add a movie"}
            </h2>
            {editingMovie && (
              <button
                type="button"
                onClick={resetForm}
                className="flex items-center gap-1 rounded-md px-2 py-1 text-sm text-gray-400 hover:bg-white/10 hover:text-white"
              >
                <X size={15} />
                Cancel
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="movie-tmdb-id" className="text-sm text-gray-300">
                TMDB movie ID
              </label>
              <div className="mt-1 flex flex-col gap-2 sm:flex-row">
                <input
                  id="movie-tmdb-id"
                  inputMode="numeric"
                  value={tmdbId}
                  onChange={(event) => setTmdbId(event.target.value)}
                  placeholder="For example, 550"
                  className={`${inputClass} mt-0 sm:flex-1`}
                />
                <button
                  type="button"
                  onClick={handleTmdbLookup}
                  disabled={
                    tmdbLoading ||
                    saving ||
                    categoriesLoading ||
                    !tmdbId.trim()
                  }
                  className="rounded-lg border border-cyan-400/40 px-4 py-2.5 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-400/10 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {tmdbLoading ? "Loading..." : "Load TMDB details"}
                </button>
              </div>
            </div>

            <label className="text-sm text-gray-300">
              Title
              <input
                required
                maxLength={255}
                value={form.title}
                onChange={(event) =>
                  setForm({ ...form, title: event.target.value })
                }
                placeholder="The Dark Knight"
                className={inputClass}
              />
            </label>

            <label className="text-sm text-gray-300">
              Release date
              <input
                type="date"
                value={form.release_date}
                
                onChange={(event) =>
                  setForm({ ...form, release_date: event.target.value })
                }
                className={inputClass} 
              />
            </label>

            <label className="text-sm text-gray-300">
              TMDB rating (0-10)
              <input
                required
                type="number"
                min="0"
                max="10"
                step="0.1"
                value={form.rating}
                onChange={(event) =>
                  setForm({ ...form, rating: event.target.value })
                }
                className={inputClass}
              />
            </label>

            <label className="text-sm text-gray-300 sm:col-span-2">
              Description
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                placeholder="A superhero crime-action film."
                className={`${inputClass} resize-y`}
              />
            </label>

            <label className="text-sm text-gray-300">
              Poster
              <input
                type="file"
                accept="image/*"
                onChange={(event) => {
                  setPosterFile(event.target.files?.[0] || null);
                  if (event.target.files?.[0]) setPosterPreview("");
                }}
                className={`${inputClass} file:mr-3 file:rounded-md file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-xs file:text-white`}
              />
              {posterFile && (
                <span className="mt-1 block text-xs text-gray-400">
                  {posterFile.name} will replace the TMDB poster.
                </span>
              )}
              {posterPreview && !posterFile && (
                <div className="mt-2 flex items-center gap-3">
                  <img
                    src={posterPreview}
                    alt={`${form.title || "Movie"} poster preview`}
                    className="h-24 w-16 rounded object-cover"
                  />
                  <span className="text-xs text-emerald-300">
                    Poster will be downloaded and saved with this movie.
                  </span>
                </div>
              )}
              {!posterPreview && !posterFile && (
                <span className="mt-1 block text-xs text-gray-500">
                  Load a TMDB ID to use its poster automatically, or choose an
                  image file here.
                </span>
              )}
              {editingMovie?.poster && !posterFile && (
                <span className="mt-1 block text-xs text-gray-500">
                  Leave empty to keep the current poster.
                </span>
              )}
            </label>

            <label className="text-sm text-gray-300">
              Category
              <select
                required
                value={form.category}
                onChange={(event) =>
                  setForm({ ...form, category: event.target.value })
                }
                disabled={Boolean(categoriesError) || categoriesLoading}
                className={inputClass}
              >
                <option value="">Select a category</option>
                {form.category.startsWith("new:") &&
                  !categoryOptions.some(
                    (category) => category.id === form.category
                  ) && (
                    <option value={form.category}>
                      {form.category.slice(4)} (new category)
                    </option>
                  )}
                {categoryOptions.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {categoriesLoading && (
                <span className="mt-1 block text-xs text-amber-300">
                  Loading categories...
                </span>
              )}
            </label>

            <label className="text-sm text-gray-300">
              Status
              <select
                value={form.status}
                onChange={(event) =>
                  setForm({ ...form, status: event.target.value })
                }
                className={inputClass}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </label>

            <label className="text-sm text-gray-300">
              Dashboard section
              <select
                value={form.home_placement}
                onChange={(event) =>
                  setForm({ ...form, home_placement: event.target.value })
                }
                className={inputClass}
              >
                {movieHomePlacementOptions.map(({ value, label }) => (
                  <option key={value || "automatic"} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-end sm:col-span-2">
              <button
                type="submit"
                disabled={saving || tmdbLoading || Boolean(categoriesError) || categoriesLoading}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-[#101114] transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={16} />
                {saving
                  ? "Saving..."
                  : editingMovie
                    ? "Save changes"
                    : "Add movie"}
              </button>
            </div>
          </form>
        </section>

        <section className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#191a1e]">
          <div className="border-b border-white/[0.08] px-5 py-4">
            <h2 className="font-semibold">Movies</h2>
          </div>
          {loading ? (
            <p className="px-5 py-10 text-center text-sm text-gray-400">
              Loading movies...
            </p>
          ) : movies.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-gray-400">
              No movies found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-white/[0.03] text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Movie</th>
                    <th className="px-5 py-3 font-medium">Category</th>
                    <th className="px-5 py-3 font-medium">Release date</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Dashboard section</th>
                    <th className="px-5 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {movies.map((movie) => (
                    <tr key={movie.id}>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          {movie.poster ? (
                            <img
                              src={movie.poster}
                              alt=""
                              className="h-12 w-9 rounded object-cover"
                            />
                          ) : (
                            <span className="flex h-12 w-9 items-center justify-center rounded bg-white/5 text-gray-500">
                              <Film size={16} />
                            </span>
                          )}
                          <span className="font-medium text-gray-100">
                            {movie.title}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-gray-400">
                        {movie.category_details?.[0]?.name || "—"}
                      </td>
                      <td className="px-5 py-3 text-gray-400">
                        {movie.release_date || "—"}
                      </td>
                      <td className="px-5 py-3">
                        <span className="rounded-full bg-white/[0.07] px-2.5 py-1 text-xs capitalize text-gray-300">
                          {movie.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-400">
                        {homePlacementLabels[movie.home_placement || ""]}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setPendingAction({ type: "edit", item: movie })
                            }
                            aria-label={`Edit ${movie.title}`}
                            className="rounded-md p-2 text-gray-400 transition hover:bg-cyan-400/10 hover:text-cyan-300"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPendingAction({ type: "delete", item: movie })
                            }
                            disabled={deletingId === movie.id}
                            aria-label={`Delete ${movie.title}`}
                            className="rounded-md p-2 text-gray-400 transition hover:bg-red-400/10 hover:text-red-300 disabled:opacity-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="flex items-center justify-between border-t border-white/[0.08] px-5 py-3">
            <button
              type="button"
              disabled={!hasPrevious || loading}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-md px-3 py-1.5 text-sm text-gray-300 hover:bg-white/[0.06] disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-xs text-gray-500">Page {page}</span>
            <button
              type="button"
              disabled={!hasNext || loading}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-md px-3 py-1.5 text-sm text-gray-300 hover:bg-white/[0.06] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </section>
      </div>
      {pendingAction && (
        <ConfirmActionModal
          title={
            pendingAction.type === "delete" ? "Delete movie?" : "Edit movie?"
          }
          description={
            pendingAction.type === "delete"
              ? `Delete "${pendingAction.item.title}"? This cannot be undone.`
              : `Open "${pendingAction.item.title}" in the edit form?`
          }
          confirmLabel={
            pendingAction.type === "delete" ? "Delete movie" : "Edit movie"
          }
          danger={pendingAction.type === "delete"}
          busy={deletingId === pendingAction.item.id}
          onCancel={() => setPendingAction(null)}
          onConfirm={() => {
            if (pendingAction.type === "delete") {
              handleDelete(pendingAction.item);
            } else {
              setPendingAction(null);
              startEditing(pendingAction.item);
            }
          }}
        />
      )}
    </main>
  );
}
