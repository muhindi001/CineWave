import api from "./api";

const personalizationService = {
  getProfile() {
    return api.get("/personalization/profile/");
  },

  updateProfile(data) {
    return api.patch("/personalization/profile/", data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  getFavorites() {
    return api.get("/personalization/favorites/");
  },

  toggleFavorite(contentType, contentId) {
    return api.post("/personalization/favorites/toggle/", {
      content_type: contentType,
      content_id: contentId,
    });
  },

  removeFavorite(favoriteId) {
    return api.delete(
      `/personalization/favorites/${favoriteId}/`
    );
  },

  getRecommendations() {
    return api.get("/personalization/recommendations/");
  },

  getPersonalizedHome() {
    return api.get("/personalization/home/");
  },
};

export default personalizationService;