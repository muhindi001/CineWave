
import api from "./api";

const streamingService = {

  // Start playback
  startStreaming: async (contentType, contentId) => {
    const response = await api.get(
      `/streaming/start/${contentType}/${contentId}/`
    );

    return response.data;
  },

  // Retrieve protected video
  getVideo: async (contentType, contentId) => {
    const response = await api.get(
      `/streaming/play/${contentType}/${contentId}/`,
      {
        responseType: "blob",
      }
    );

    return response.data;
  },

  // Save playback progress
  updateProgress: async (data) => {
    const response = await api.post(
      "/streaming/progress/",
      data
    );

    return response.data;
  },

   // Keep your existing Phase 5 methods.

  getPlaybackMetadata(contentType, contentId) {
    return api.get(
      `/streaming/metadata/${contentType}/${contentId}/`
    );
  },

  updateProgress(data) {
    return api.post("/streaming/progress/", data);
  },

  // Watch history
  getWatchHistory: async () => {
    const response = await api.get(
      "/streaming/history/"
    );

    return response.data;
  },

  // Continue watching
  getContinueWatching: async () => {
    const response = await api.get(
      "/streaming/continue-watching/"
    );


    return response.data;
  },

};

export default streamingService;
