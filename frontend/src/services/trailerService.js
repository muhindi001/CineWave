import api from "./api";

const trailerRequests = new Map();

const trailerService = {
  getTrailers: async (mediaType, tmdbId) => {
    const requestKey = `${mediaType}:${tmdbId}`;
    if (trailerRequests.has(requestKey)) {
      return trailerRequests.get(requestKey);
    }

    const request = api
      .get(`/tmdb/trailers/${mediaType}/${tmdbId}/`)
      .then(({ data }) =>
        (data.trailers || data.results || []).filter(
          (trailer) => trailer.key && trailer.site === "YouTube"
        )
      )
      .catch((error) => {
        trailerRequests.delete(requestKey);
        throw error;
      });

    trailerRequests.set(requestKey, request);
    return request;
  },
};

export default trailerService;
