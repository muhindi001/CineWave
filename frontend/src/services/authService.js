import api from "./api";

const authService = {
    async register(userData) {
        const response = await api.post(
            "/users/register/",
            userData
        );

        return response.data;
    },

    async login(credentials) {
        const response = await api.post(
            "/users/login/",
            credentials
        );

        const { access, refresh } = response.data;

        if (!access || !refresh) {
            throw new Error("The login response did not contain JWT tokens.");
        }

        localStorage.setItem("access_token", access);
        localStorage.setItem("refresh_token", refresh);

        return response.data;
    },

    async getProfile() {
        const response = await api.get("/users/profile/");
        return response.data;
    },

    logout() {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
    },
};

export default authService;