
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

  getPlaybackMetadata(contentType, contentId) {
    return api.get(
      `/streaming/metadata/${contentType}/${contentId}/`
    );
  },

  updateProgress: async ({ content_type, content_id, position, duration }) => {
    if (content_type !== "movie" && content_type !== "episode") {
      throw new Error("Playback content type must be movie or episode.");
    }

    const response = await api.post("/streaming/history/", {
      [content_type]: content_id,
      progress_seconds: Math.max(0, Math.floor(position)),
      completed: duration > 0 && position >= duration,
    });

    return response.data;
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
