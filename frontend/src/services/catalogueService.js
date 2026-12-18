
import api from "./api";

export const catalogueService = {
  // Movies
  getMovies: async (params = {}) => {
    const response = await api.get("/movies/", { params });
    return response.data;
  },

  getMovie: async (id) => {
    const response = await api.get(`/movies/${id}/`);
    return response.data;
  },

  getMovieTmdbDetails: async (tmdbId) => {
    const response = await api.get(`/movies/tmdb/lookup/${tmdbId}/`);
    return response.data.data;
  },

  createMovie: async (movieData) => {
    const response = await api.post("/movies/", movieData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  updateMovie: async (id, movieData) => {
    const response = await api.patch(`/movies/${id}/`, movieData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  deleteMovie: async (id) => {
    await api.delete(`/movies/${id}/`);
  },

  // TV Series
  getSeries: async (params = {}) => {
    const response = await api.get("/series/", { params });
    return response.data;
  },

  getSeriesDetail: async (id) => {
    const response = await api.get(`/series/${id}/`);
    return response.data;
  },

  getSeriesTmdbDetails: async (tmdbId) => {
    const response = await api.get(`/series/tmdb/lookup/${tmdbId}/`);
    return response.data.data;
  },

  createSeries: async (seriesData) => {
    const response = await api.post("/series/", seriesData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  updateSeries: async (id, seriesData) => {
    const response = await api.patch(`/series/${id}/`, seriesData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  deleteSeries: async (id) => {
    await api.delete(`/series/${id}/`);
  },

    // Seasons
  getSeasons: async (seriesId) => {
    const response = await api.get(
      `/series/${seriesId}/seasons/`
    );
    return response.data;
  },

  getSeason: async (seasonId) => {
    const response = await api.get(
      `/series/seasons/${seasonId}/`
    );
    return response.data;
  },

  // Episodes
  getEpisodes: async (seasonId) => {
    const response = await api.get(
      `/series/seasons/${seasonId}/episodes/`
    );
    return response.data;
  },

  getEpisode: async (episodeId) => {
    const response = await api.get(
      `/series/episodes/${episodeId}/`
    );
    return response.data;
  },

  // Categories
  getCategories: async () => {
    const response = await api.get("/categories/");
    return response.data;
  },

  createCategory: async (name) => {
    const response = await api.post("/categories/", { name });
    return response.data;
  },

  getGenres: async () => {
    const response = await api.get("/genres/");
    return response.data;
  },
};

export default catalogueService;
