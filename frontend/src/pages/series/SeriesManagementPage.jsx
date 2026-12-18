import { useCallback, useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { ArrowLeft, Pencil, Plus, Trash2, Tv, X } from "lucide-react";

import ConfirmActionModal from "../../components/ConfirmActionModal";
import { useAuth } from "../../context/AuthContext";
import catalogueService from "../../services/catalogueService";
import {
  getCategoryOptions,
  getTmdbCategoryOption,
} from "../../constants/catalogueCategories";
import {
  homePlacementLabels,
  seriesHomePlacementOptions,
} from "../../constants/homePlacementOptions";

const emptySeries = {
  title: "",
  description: "",
  release_year: "",
  rating: "0",
  category: "",
  number_of_seasons: "0",
  production_status: "ongoing",
  home_placement: "trending_tv",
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
  return error.message || "The TV series could not be saved. Please try again.";
}

export default function SeriesManagementPage() {
  const { user } = useAuth();
  const isMovieAdmin =
    user?.role === "admin" || user?.is_staff || user?.is_superuser;
  const [series, setSeries] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);
  const [editingSeries, setEditingSeries] = useState(null);
  const [form, setForm] = useState(emptySeries);
  const [tmdbId, setTmdbId] = useState("");
  const [tmdbLoading, setTmdbLoading] = useState(false);
  const [posterFile, setPosterFile] = useState(null);
  const [posterPreview, setPosterPreview] = useState("");

  const loadSeries = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await catalogueService.getSeries({ page });
      setSeries(getResults(data));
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
    if (isMovieAdmin) loadSeries();
  }, [isMovieAdmin, loadSeries]);

  const categoryOptions = getCategoryOptions(categories);

  if (!isMovieAdmin) return <Navigate to="/dashboard" replace />;

  const resetForm = () => {
    setEditingSeries(null);
    setForm(emptySeries);
    setTmdbId("");
    setPosterPreview("");
    setPosterFile(null);
  };

  const startEditing = (item) => {
    setEditingSeries(item);
    setForm({
      title: item.title || "",
      description: item.description || "",
      release_year: item.release_year
        ? `${item.release_year}-01-01`
        : "",
      rating: String(item.rating ?? "0"),
      category: String(item.categories?.[0] || ""),
      number_of_seasons: String(
        item.number_of_seasons ?? item.season_count ?? 0
      ),
      production_status: item.production_status || "ongoing",
      home_placement: item.home_placement || "",
    });
    setTmdbId(item.tmdb_id ? String(item.tmdb_id) : "");
    setPosterPreview(item.poster || "");
    setPosterFile(null);
    setError("");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleTmdbLookup = async () => {
    const normalizedId = tmdbId.trim();
    if (!/^\d+$/.test(normalizedId) || Number(normalizedId) <= 0) {
      setError("Enter a valid TMDB TV series ID.");
      return;
    }

    setTmdbLoading(true);
    setError("");
    setNotice("");
    try {
      const seriesDetails =
        await catalogueService.getSeriesTmdbDetails(normalizedId);
      const tmdbCategory = getTmdbCategoryOption(
        seriesDetails.genres,
        categoryOptions
      );
      setForm((current) => ({
        ...current,
        title: seriesDetails.title || current.title,
        description: seriesDetails.overview || current.description,
        release_year: seriesDetails.release_date
          ? `${seriesDetails.release_date.slice(0, 4)}-01-01`
          : current.release_year,
        rating:
          seriesDetails.rating != null
            ? String(seriesDetails.rating)
            : current.rating,
        category: tmdbCategory?.id || current.category,
        number_of_seasons:
          seriesDetails.number_of_seasons != null
            ? String(seriesDetails.number_of_seasons)
            : current.number_of_seasons,
      }));
      setPosterPreview(seriesDetails.poster || editingSeries?.poster || "");
      setNotice(
        `TMDB series details loaded.${tmdbCategory ? ` Category set to ${tmdbCategory.name}.` : ""} ${
          seriesDetails.poster
            ? "Its poster will be saved with the series."
            : "No poster is available for this series."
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

    const seriesData = new FormData();
    seriesData.append("title", form.title.trim());
    seriesData.append("description", form.description.trim());
    seriesData.append("release_year", form.release_year.slice(0, 4));
    seriesData.append("rating", form.rating);
    seriesData.append("number_of_seasons", form.number_of_seasons);
    seriesData.append("production_status", form.production_status);
    seriesData.append("home_placement", form.home_placement);
    if (tmdbId.trim()) seriesData.append("tmdb_id", tmdbId.trim());
    if (!editingSeries) seriesData.append("status", "published");
    if (posterFile) seriesData.append("poster", posterFile);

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
      seriesData.append("categories", categoryId);

      if (editingSeries) {
        await catalogueService.updateSeries(editingSeries.id, seriesData);
        setNotice("TV series updated.");
      } else {
        await catalogueService.createSeries(seriesData);
        setNotice("TV series added.");
      }
      resetForm();
      if (page !== 1) setPage(1);
      else await loadSeries();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    setDeletingId(item.id);
    setError("");
    setNotice("");
    try {
      await catalogueService.deleteSeries(item.id);
      setNotice(`"${item.title}" was deleted.`);
      if (series.length === 1 && page > 1) setPage((current) => current - 1);
      else await loadSeries();
      if (editingSeries?.id === item.id) resetForm();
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
              <Tv size={22} />
            </span>
            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                TV series management
              </h1>
              <p className="mt-1 text-sm text-gray-400">
                Add, update, and remove series from the catalogue.
              </p>
            </div>
          </div>
        </header>

        {(error || categoriesError) && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
          >
            {error || `Unable to load categories: ${categoriesError}`}
          </div>
        )}
        {notice && (
          <div
            role="status"
            className="mb-5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
          >
            {notice}
          </div>
        )}

        <section className="mb-8 rounded-xl border border-white/[0.08] bg-[#191a1e] p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              {editingSeries ? `Edit ${editingSeries.title}` : "Add a TV series"}
            </h2>
            {editingSeries && (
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
              <label htmlFor="series-tmdb-id" className="text-sm text-gray-300">
                TMDB TV series ID
              </label>
              <div className="mt-1 flex flex-col gap-2 sm:flex-row">
                <input
                  id="series-tmdb-id"
                  inputMode="numeric"
                  value={tmdbId}
                  onChange={(event) => setTmdbId(event.target.value)}
                  placeholder="For example, 1396"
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
                placeholder="Series title"
                className={inputClass}
              />
            </label>

            <label className="text-sm text-gray-300">
              Release year
              <input
                required
                type="date"
                min="1888-01-01"
                max="2200-12-31"
                value={form.release_year}
                onChange={(event) =>
                  setForm({ ...form, release_year: event.target.value })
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
                placeholder="Describe the TV series."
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
                    alt={`${form.title || "Series"} poster preview`}
                    className="h-24 w-16 rounded object-cover"
                  />
                  <span className="text-xs text-emerald-300">
                    Poster will be downloaded and saved with this series.
                  </span>
                </div>
              )}
              {!posterPreview && !posterFile && (
                <span className="mt-1 block text-xs text-gray-500">
                  Load a TMDB ID to use its poster automatically, or choose an
                  image file here.
                </span>
              )}
              {editingSeries?.poster && !posterFile && (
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
              Number of seasons
              <input
                required
                type="number"
                min="0"
                value={form.number_of_seasons}
                onChange={(event) =>
                  setForm({ ...form, number_of_seasons: event.target.value })
                }
                className={inputClass}
              />
              {editingSeries && (
                <span className="mt-1 block text-xs text-gray-500">
                  Seasons with episodes cannot be removed by lowering this
                  number.
                </span>
              )}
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

            <label className="text-sm text-gray-300">
              Status
              <select
                value={form.production_status}
                onChange={(event) =>
                  setForm({ ...form, production_status: event.target.value })
                }
                className={inputClass}
              >
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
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
                {seriesHomePlacementOptions.map(({ value, label }) => (
                  <option key={value || "automatic"} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-end sm:col-span-2">
              <button
                type="submit"
                disabled={
                  saving ||
                  tmdbLoading ||
                  Boolean(categoriesError) ||
                  categoriesLoading
                }
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-[#101114] transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={16} />
                {saving
                  ? "Saving..."
                  : editingSeries
                    ? "Save changes"
                    : "Add TV series"}
              </button>
            </div>
          </form>
        </section>

        <section className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#191a1e]">
          <div className="border-b border-white/[0.08] px-5 py-4">
            <h2 className="font-semibold">TV Series</h2>
          </div>
          {loading ? (
            <p className="px-5 py-10 text-center text-sm text-gray-400">
              Loading TV series...
            </p>
          ) : series.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-gray-400">
              No TV series found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-white/[0.03] text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Series</th>
                    <th className="px-5 py-3 font-medium">Category</th>
                    <th className="px-5 py-3 font-medium">Year</th>
                    <th className="px-5 py-3 font-medium">Seasons</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Dashboard section</th>
                    <th className="px-5 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {series.map((item) => (
                    <tr key={item.id}>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          {item.poster ? (
                            <img
                              src={item.poster}
                              alt=""
                              className="h-12 w-9 rounded object-cover"
                            />
                          ) : (
                            <span className="flex h-12 w-9 items-center justify-center rounded bg-white/5 text-gray-500">
                              <Tv size={16} />
                            </span>
                          )}
                          <span className="font-medium text-gray-100">
                            {item.title}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-gray-400">
                        {item.category_details?.[0]?.name || "—"}
                      </td>
                      <td className="px-5 py-3 text-gray-400">
                        {item.release_year || "—"}
                      </td>
                      <td className="px-5 py-3 text-gray-400">
                        {item.number_of_seasons ?? item.season_count ?? 0}
                      </td>
                      <td className="px-5 py-3">
                        <span className="rounded-full bg-white/[0.07] px-2.5 py-1 text-xs capitalize text-gray-300">
                          {item.production_status || "ongoing"}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-400">
                        {homePlacementLabels[item.home_placement || ""]}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setPendingAction({ type: "edit", item })
                            }
                            aria-label={`Edit ${item.title}`}
                            className="rounded-md p-2 text-gray-400 transition hover:bg-cyan-400/10 hover:text-cyan-300"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPendingAction({ type: "delete", item })
                            }
                            disabled={deletingId === item.id}
                            aria-label={`Delete ${item.title}`}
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
            pendingAction.type === "delete"
              ? "Delete TV series?"
              : "Edit TV series?"
          }
          description={
            pendingAction.type === "delete"
              ? `Delete "${pendingAction.item.title}" and all of its seasons and episodes? This cannot be undone.`
              : `Open "${pendingAction.item.title}" in the edit form?`
          }
          confirmLabel={
            pendingAction.type === "delete"
              ? "Delete series"
              : "Edit series"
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
